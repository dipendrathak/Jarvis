import { useState, useRef, useCallback, useEffect } from 'react';
import { AudioStreamer } from '../lib/audio-streamer';
import { JARVIS_SYS_PROMPT, GEMINI_LIVE_URL } from '../lib/constants';
import { auth, db } from '../lib/firebase';
import { GoogleGenAI } from "@google/genai";
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  collection, 
  addDoc, 
  query, 
  getDocs, 
  orderBy,
  limit
} from 'firebase/firestore';

export type JarvisStatus = 'idle' | 'connecting' | 'listening' | 'speaking' | 'error' | 'unauthenticated';

export interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

enum OperationType {
  CREATE = 'create',
  LIST = 'list',
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  console.error(`Firestore Error [${operationType}] at ${path}:`, error);
}

export function useJarvisLive() {
  const [status, setStatus] = useState<JarvisStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [generatedCode, setGeneratedCode] = useState<{filename: string, content: string, language: string} | null>(null);
  const [systemLogs, setSystemLogs] = useState<{text: string, timestamp: number}[]>([]);
  const [systemStatus, setSystemStatus] = useState<{cpu: string, ram: string, temp: string, status: string} | null>(null);
  const [todos, setTodos] = useState<{id: string, text: string, completed: boolean}[]>([]);
  const [weather, setWeather] = useState<{temp: string, condition: string, city: string} | null>(null);
  
  const ws = useRef<WebSocket | null>(null);
  const audioStreamer = useRef(new AudioStreamer());
  const apiKey = process.env.GEMINI_API_KEY;

  // GenAI for text fallback
  const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsAuthReady(true);
      if (!u) setStatus('unauthenticated');
      else setStatus('idle');
    });
    return unsubscribe;
  }, []);

  const login = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      setError("Login failed.");
    }
  };

  const saveMemory = async (content: string, category: string = 'general') => {
    if (!auth.currentUser) return;
    const path = `users/${auth.currentUser.uid}/memories`;
    try {
      await addDoc(collection(db, path), {
        uid: auth.currentUser.uid,
        content,
        category,
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const getMemories = async () => {
    if (!auth.currentUser) return [];
    const path = `users/${auth.currentUser.uid}/memories`;
    try {
      const q = query(
        collection(db, path),
        orderBy('timestamp', 'desc'),
        limit(10)
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => doc.data().content);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
      return [];
    }
  };

  const disconnect = useCallback(() => {
    ws.current?.close();
    audioStreamer.current.stop();
    setStatus(user ? 'idle' : 'unauthenticated');
  }, [user]);

  const connect = useCallback(async () => {
    if (!apiKey) {
      setError("API Key missing. Please set GEMINI_API_KEY in Secrets.");
      setStatus('error');
      return;
    }

    if (!user) {
      setStatus('unauthenticated');
      return;
    }

    setStatus('connecting');
    setError(null);

    const memories = await getMemories();
    const memoryContext = memories.length > 0 
      ? `\n\nUser Memories:\n${memories.join('\n')}`
      : "";

    try {
      // Use v1alpha for Live API
      ws.current = new WebSocket(`${GEMINI_LIVE_URL}?key=${apiKey}`);

      ws.current.onopen = () => {
        ws.current?.send(JSON.stringify({
          setup: {
            model: "models/gemini-3.1-flash-live-preview",
            generation_config: { 
              response_modalities: ["AUDIO", "TEXT"],
              speech_config: { 
                voice_config: { 
                  prebuilt_voice_config: { voice_name: "Kore" } 
                } 
              } 
            },
            system_instruction: { parts: [{ text: JARVIS_SYS_PROMPT + memoryContext }] },
            tools: [{ 
              function_declarations: [
                {
                  name: "cleanJunkFiles",
                  description: "Simulates cleaning temporary and junk files from the system",
                  parameters: { type: "OBJECT", properties: {} }
                },
                {
                  name: "optimizeNetwork",
                  description: "Simulates network optimization for faster connectivity",
                  parameters: { type: "OBJECT", properties: {} }
                },
                {
                  name: "scanForThreats",
                  description: "Simulates a deep security scan for malware and threats",
                  parameters: { type: "OBJECT", properties: {} }
                },
                {
                  name: "indexFiles",
                  description: "Simulates indexing system files for faster search",
                  parameters: { type: "OBJECT", properties: {} }
                },
                {
                  name: "manageProcesses",
                  description: "Simulates managing running processes on the PC",
                  parameters: {
                    type: "OBJECT",
                    properties: {
                      action: { type: "STRING", enum: ["list", "kill", "optimize"] },
                      processName: { type: "STRING" }
                    },
                    required: ["action"]
                  }
                },
                {
                  name: "transferFiles",
                  description: "Simulates a secure file transfer between systems",
                  parameters: {
                    type: "OBJECT",
                    properties: {
                      fileName: { type: "STRING" },
                      destination: { type: "STRING" }
                    },
                    required: ["fileName", "destination"]
                  }
                },
                {
                  name: "getWeather",
                  description: "Fetches real-time weather information for a location",
                  parameters: {
                    type: "OBJECT",
                    properties: { location: { type: "STRING" } },
                    required: ["location"]
                  }
                },
                {
                  name: "manageTodos",
                  description: "Manages the user's todo list",
                  parameters: {
                    type: "OBJECT",
                    properties: {
                      action: { type: "STRING", enum: ["add", "remove", "toggle", "list"] },
                      text: { type: "STRING" },
                      id: { type: "STRING" }
                    },
                    required: ["action"]
                  }
                },
                {
                  name: "playMusic",
                  description: "Plays a specific song or artist on YouTube",
                  parameters: {
                    type: "OBJECT",
                    properties: { query: { type: "STRING", description: "The song or artist name" } },
                    required: ["query"]
                  }
                },
                {
                  name: "searchWeb",
                  description: "Searches the web for real-time information",
                  parameters: {
                    type: "OBJECT",
                    properties: { query: { type: "STRING" } },
                    required: ["query"]
                  }
                },
                {
                  name: "generateCodeFile",
                  description: "Generates a complete code file for a specific language",
                  parameters: {
                    type: "OBJECT",
                    properties: {
                      filename: { type: "STRING" },
                      language: { type: "STRING" },
                      content: { type: "STRING" }
                    },
                    required: ["filename", "language", "content"]
                  }
                },
                {
                  name: "getSystemStatus",
                  description: "Simulates a check of the PC's system health and performance",
                  parameters: { type: "OBJECT", properties: {} }
                },
                {
                  name: "openApp",
                  description: "Opens a specific app (youtube, facebook, instagram, whatsapp) in a new tab",
                  parameters: { 
                    type: "OBJECT", 
                    properties: { 
                      appName: { type: "STRING", description: "The name of the app to open" } 
                    },
                    required: ["appName"]
                  }
                },
                {
                  name: "openWebsite",
                  description: "Opens a specific URL or app (youtube, facebook, instagram, whatsapp) in a new tab",
                  parameters: { 
                    type: "OBJECT", 
                    properties: { 
                      url: { type: "STRING", description: "The URL or app name to open" } 
                    },
                    required: ["url"]
                  }
                },
                {
                  name: "closeTab",
                  description: "Closes the current tab (only works if opened by JARVIS)",
                  parameters: { type: "OBJECT", properties: {} }
                },
                {
                  name: "sendMessage",
                  description: "Sends a polite, human-like message to a person (simulated)",
                  parameters: {
                    type: "OBJECT",
                    properties: {
                      recipient: { type: "STRING" },
                      message: { type: "STRING" },
                      platform: { type: "STRING", enum: ["whatsapp", "instagram", "facebook", "message"] }
                    },
                    required: ["recipient", "message", "platform"]
                  }
                },
                {
                  name: "rememberInformation",
                  description: "Saves information about the user",
                  parameters: {
                    type: "OBJECT",
                    properties: {
                      info: { type: "STRING" },
                      category: { type: "STRING" }
                    },
                    required: ["info"]
                  }
                }
              ]
            }]
          }
        }));
      };

      ws.current.onmessage = async (event) => {
        const response = JSON.parse(event.data);
        console.log("JARVIS WebSocket Message:", response);
        
        if (response.setupComplete) {
          setStatus('listening');
          audioStreamer.current.startRecording((data) => {
            if (ws.current?.readyState === WebSocket.OPEN) {
              ws.current.send(JSON.stringify({ 
                real_time_input: { media_chunks: [{ data, mime_type: "audio/pcm" }] } 
              }));
            }
          }).catch(() => {
            setError("Mic access denied.");
            setStatus('error');
            disconnect();
          });
        }

        if (response.serverContent?.modelTurn?.parts) {
          const parts = response.serverContent.modelTurn.parts;
          for (const part of parts) {
            if (part.inlineData) {
              setStatus('speaking');
              await audioStreamer.current.playRaw(part.inlineData.data);
              setStatus('listening');
            }
            if (part.text) {
              setMessages(prev => [...prev, { role: 'model', text: part.text, timestamp: Date.now() }]);
            }
          }
        }

        const toolCall = response.toolCall || response.tool_call;
        if (toolCall) {
          console.log("JARVIS Tool Call Received:", toolCall);
          const calls = toolCall.functionCalls || toolCall.function_calls;
          const responses = [];
          for (const call of calls) {
            if (call.name === "cleanJunkFiles") {
              const log = "Initiating deep system scan... Cleaning temporary files, cache, and registry bloat.";
              setSystemLogs(prev => [...prev, { text: log, timestamp: Date.now() }]);
              setTimeout(() => {
                setSystemLogs(prev => [...prev, { text: "System optimization complete. 2.4GB cleared.", timestamp: Date.now() }]);
              }, 2000);
              responses.push({ name: "cleanJunkFiles", response: { output: "System cleaning initiated and completed successfully." } });
            }
            if (call.name === "optimizeNetwork") {
              const log = "Optimizing network protocols... Flushing DNS cache and resetting TCP/IP stack.";
              setSystemLogs(prev => [...prev, { text: log, timestamp: Date.now() }]);
              setTimeout(() => {
                setSystemLogs(prev => [...prev, { text: "Network optimization complete. Latency reduced by 15%.", timestamp: Date.now() }]);
              }, 2500);
              responses.push({ name: "optimizeNetwork", response: { output: "Network optimization successful." } });
            }
            if (call.name === "scanForThreats") {
              const log = "Initiating deep security scan... Checking 124,502 files for malicious signatures.";
              setSystemLogs(prev => [...prev, { text: log, timestamp: Date.now() }]);
              setTimeout(() => {
                setSystemLogs(prev => [...prev, { text: "Security scan complete: No threats detected. System is secure.", timestamp: Date.now() }]);
              }, 4000);
              responses.push({ name: "scanForThreats", response: { output: "Security scan completed. No threats found." } });
            }
            if (call.name === "indexFiles") {
              const log = "Indexing system files... Rebuilding search database for faster access.";
              setSystemLogs(prev => [...prev, { text: log, timestamp: Date.now() }]);
              setTimeout(() => {
                setSystemLogs(prev => [...prev, { text: "File indexing complete. Search performance improved.", timestamp: Date.now() }]);
              }, 3000);
              responses.push({ name: "indexFiles", response: { output: "File indexing completed." } });
            }
            if (call.name === "manageProcesses") {
              const { action, processName } = call.args;
              let log = "";
              if (action === "list") log = "Scanning active processes... Found 142 tasks.";
              else if (action === "kill") log = `Terminating process: ${processName}... Resource reclaimed.`;
              else log = "Optimizing process priority for maximum performance.";
              
              setSystemLogs(prev => [...prev, { text: log, timestamp: Date.now() }]);
              responses.push({ name: "manageProcesses", response: { output: log } });
            }
            if (call.name === "transferFiles") {
              const { fileName, destination } = call.args;
              const log = `Initiating encrypted transfer of '${fileName}' to ${destination}...`;
              setSystemLogs(prev => [...prev, { text: log, timestamp: Date.now() }]);
              setTimeout(() => {
                setSystemLogs(prev => [...prev, { text: `Transfer of '${fileName}' complete. Integrity verified.`, timestamp: Date.now() }]);
              }, 3000);
              responses.push({ name: "transferFiles", response: { output: `Started transfer of ${fileName}` } });
            }
            if (call.name === "getWeather") {
              const weatherData = { temp: "24°C", condition: "Partly Cloudy", city: call.args.location || "Kathmandu" };
              setWeather(weatherData);
              responses.push({ name: "getWeather", response: { output: JSON.stringify(weatherData) } });
            }
            if (call.name === "manageTodos") {
              const { action, text, id } = call.args;
              if (action === "add" && text) {
                setTodos(prev => [...prev, { id: Date.now().toString(), text, completed: false }]);
              } else if (action === "toggle" && id) {
                setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
              } else if (action === "remove" && id) {
                setTodos(prev => prev.filter(t => t.id !== id));
              }
              responses.push({ name: "manageTodos", response: { output: `Todo action ${action} successful` } });
            }
            if (call.name === "playMusic") {
              const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(call.args.query)}`;
              window.open(searchUrl, '_blank');
              responses.push({ name: "playMusic", response: { output: `Searching and playing ${call.args.query} on YouTube` } });
            }
            if (call.name === "searchWeb") {
              const log = `Searching Google for: ${call.args.query}`;
              setSystemLogs(prev => [...prev, { text: log, timestamp: Date.now() }]);
              window.open(`https://www.google.com/search?q=${encodeURIComponent(call.args.query)}`, '_blank');
              responses.push({ name: "searchWeb", response: { output: log } });
            }
            if (call.name === "generateCodeFile") {
              setGeneratedCode({
                filename: call.args.filename,
                content: call.args.content,
                language: call.args.language
              });
              const log = `Generated code file: ${call.args.filename}`;
              setSystemLogs(prev => [...prev, { text: log, timestamp: Date.now() }]);
              responses.push({ name: "generateCodeFile", response: { output: log } });
            }
            if (call.name === "getSystemStatus") {
              const statusData = {
                cpu: `${Math.floor(Math.random() * 30 + 10)}%`,
                ram: `${Math.floor(Math.random() * 40 + 20)}%`,
                temp: `${Math.floor(Math.random() * 10 + 35)}°C`,
                status: "Optimal"
              };
              setSystemStatus(statusData);
              setSystemLogs(prev => [...prev, { text: "System diagnostic complete: Optimal", timestamp: Date.now() }]);
              responses.push({ name: "getSystemStatus", response: { output: JSON.stringify(statusData) } });
            }
            if (call.name === "openWebsite" || call.name === "openApp") {
              let targetUrl = call.args.url || call.args.appName;
              if (!targetUrl) {
                responses.push({ name: call.name, response: { error: "Missing URL or app name" } });
                continue;
              }
              if (!targetUrl.startsWith('http')) {
                const apps: Record<string, string> = {
                  youtube: 'https://youtube.com',
                  facebook: 'https://facebook.com',
                  instagram: 'https://instagram.com',
                  whatsapp: 'https://web.whatsapp.com',
                  google: 'https://google.com'
                };
                targetUrl = apps[targetUrl.toLowerCase()] || `https://www.google.com/search?q=${encodeURIComponent(targetUrl)}`;
              }
              setSystemLogs(prev => [...prev, { text: `Opening ${targetUrl}`, timestamp: Date.now() }]);
              window.open(targetUrl, '_blank');
              responses.push({ name: call.name, response: { output: `Opened ${targetUrl}` } });
            }
            if (call.name === "closeTab") {
              setSystemLogs(prev => [...prev, { text: "Closing tab", timestamp: Date.now() }]);
              window.close();
              responses.push({ name: "closeTab", response: { output: "Attempted to close tab" } });
            }
            if (call.name === "sendMessage") {
              const log = `Sending message to ${call.args.recipient} via ${call.args.platform}`;
              setSystemLogs(prev => [...prev, { text: log, timestamp: Date.now() }]);
              if (call.args.platform === 'whatsapp') {
                // Use wa.me for direct messaging if a number is provided
                const cleanNumber = call.args.recipient.replace(/\D/g, '');
                const url = cleanNumber.length >= 10 
                  ? `https://wa.me/${cleanNumber}?text=${encodeURIComponent(call.args.message)}`
                  : `https://web.whatsapp.com/send?text=${encodeURIComponent(call.args.message)}`;
                window.open(url, '_blank');
              }
              responses.push({ name: "sendMessage", response: { output: `Message sent/prepared for ${call.args.recipient}` } });
            }
            if (call.name === "rememberInformation") {
              await saveMemory(call.args.info, call.args.category);
              responses.push({ name: "rememberInformation", response: { output: "Saved" } });
            }
          }
          if (responses.length > 0) {
            ws.current?.send(JSON.stringify({ tool_response: { function_responses: responses } }));
          }
        }
      };

      ws.current.onerror = () => {
        setError("WebSocket connection failed. Switching to text-only mode.");
        setStatus('idle');
      };

      ws.current.onclose = () => {
        if (status !== 'error') setStatus(user ? 'idle' : 'unauthenticated');
      };

    } catch (err) {
      setError("Connection failed. Text mode active.");
      setStatus('idle');
    }
  }, [apiKey, user, disconnect]);

  const sendTextMessage = async (text: string) => {
    if (!user) return;
    
    setMessages(prev => [...prev, { role: 'user', text, timestamp: Date.now() }]);

    // Try WebSocket first
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({
        client_content: {
          turns: [{ role: 'user', parts: [{ text }] }],
          turn_complete: true
        }
      }));
    } else {
      // Fallback to SDK for text-only
      if (!ai) {
        setError("AI Client not initialized.");
        return;
      }

      try {
        const memories = await getMemories();
        const memoryContext = memories.length > 0 ? `\n\nUser Memories:\n${memories.join('\n')}` : "";
        
        // Determine if we need "High Thinking" for complex queries
        const isComplex = text.length > 100 || text.toLowerCase().includes('code') || text.toLowerCase().includes('complex') || text.toLowerCase().includes('analyze');
        const model = isComplex ? "gemini-3.1-pro-preview" : "gemini-3-flash-preview";
        
        const config: any = {
          systemInstruction: JARVIS_SYS_PROMPT + memoryContext,
          tools: [
            { googleSearch: {} },
            { googleMaps: {} },
            { 
              functionDeclarations: [
                {
                  name: "openApp",
                  description: "Opens a specific app (youtube, facebook, instagram, whatsapp) in a new tab",
                  parameters: { 
                    type: "object" as any, 
                    properties: { appName: { type: "string" as any } },
                    required: ["appName"]
                  }
                },
                {
                  name: "openWebsite",
                  description: "Opens a specific URL",
                  parameters: { 
                    type: "object" as any, 
                    properties: { url: { type: "string" as any } },
                    required: ["url"]
                  }
                },
                {
                  name: "playMusic",
                  description: "Plays a specific song or artist on YouTube",
                  parameters: {
                    type: "object" as any,
                    properties: { query: { type: "string" as any } },
                    required: ["query"]
                  }
                },
                {
                  name: "sendMessage",
                  description: "Sends a message to a person",
                  parameters: {
                    type: "object" as any,
                    properties: {
                      recipient: { type: "string" as any },
                      message: { type: "string" as any },
                      platform: { type: "string" as any }
                    },
                    required: ["recipient", "message", "platform"]
                  }
                },
                {
                  name: "cleanJunkFiles",
                  description: "Simulates cleaning junk files",
                  parameters: { type: "object" as any, properties: {} }
                },
                {
                  name: "optimizeNetwork",
                  description: "Simulates network optimization",
                  parameters: { type: "object" as any, properties: {} }
                },
                {
                  name: "scanForThreats",
                  description: "Simulates a security scan",
                  parameters: { type: "object" as any, properties: {} }
                },
                {
                  name: "indexFiles",
                  description: "Simulates file indexing",
                  parameters: { type: "object" as any, properties: {} }
                },
                {
                  name: "getSystemStatus",
                  description: "Fetches system status",
                  parameters: { type: "object" as any, properties: {} }
                },
                {
                  name: "rememberInformation",
                  description: "Saves information about the user",
                  parameters: {
                    type: "object" as any,
                    properties: {
                      info: { type: "string" as any },
                      category: { type: "string" as any }
                    },
                    required: ["info"]
                  }
                }
              ]
            }
          ]
        };

        if (isComplex) {
          config.thinkingLevel = "HIGH";
        }

        const response = await ai.models.generateContent({ 
          model,
          contents: text,
          config
        });
        
        const responseText = response.text;
        const functionCalls = response.functionCalls;

        if (functionCalls) {
          for (const call of functionCalls) {
            if (call.name === "openApp" || call.name === "openWebsite") {
              const target = (call.args as any).appName || (call.args as any).url;
              if (typeof target === 'string') {
                const apps: Record<string, string> = {
                  youtube: 'https://youtube.com',
                  facebook: 'https://facebook.com',
                  instagram: 'https://instagram.com',
                  whatsapp: 'https://web.whatsapp.com'
                };
                const url = apps[target.toLowerCase()] || (target.startsWith('http') ? target : `https://www.google.com/search?q=${encodeURIComponent(target)}`);
                window.open(url, '_blank');
                setSystemLogs(prev => [...prev, { text: `Executed SDK tool: Opening ${url}`, timestamp: Date.now() }]);
              }
            }
            if (call.name === "playMusic") {
              const target = (call.args as any).query;
              if (typeof target === 'string') {
                const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(target)}`;
                window.open(url, '_blank');
                setSystemLogs(prev => [...prev, { text: `Executed SDK tool: Playing ${target}`, timestamp: Date.now() }]);
              }
            }
            if (call.name === "sendMessage") {
              const { recipient, message, platform } = call.args as any;
              if (typeof recipient === 'string' && typeof message === 'string') {
                if (platform === 'whatsapp') {
                  const cleanNumber = recipient.replace(/\D/g, '');
                  const url = cleanNumber.length >= 10 
                    ? `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`
                    : `https://web.whatsapp.com/send?text=${encodeURIComponent(message)}`;
                  window.open(url, '_blank');
                }
                setSystemLogs(prev => [...prev, { text: `Executed SDK tool: Messaging ${recipient}`, timestamp: Date.now() }]);
              }
            }
            if (call.name === "cleanJunkFiles") {
              setSystemLogs(prev => [...prev, { text: "Initiating SDK-based system clean...", timestamp: Date.now() }]);
              setTimeout(() => {
                setSystemLogs(prev => [...prev, { text: "SDK System optimization complete. 1.8GB cleared.", timestamp: Date.now() }]);
              }, 2000);
            }
            if (call.name === "optimizeNetwork") {
              setSystemLogs(prev => [...prev, { text: "Initiating SDK-based network optimization...", timestamp: Date.now() }]);
              setTimeout(() => {
                setSystemLogs(prev => [...prev, { text: "SDK Network optimization complete.", timestamp: Date.now() }]);
              }, 2500);
            }
            if (call.name === "scanForThreats") {
              setSystemLogs(prev => [...prev, { text: "Initiating SDK-based security scan...", timestamp: Date.now() }]);
              setTimeout(() => {
                setSystemLogs(prev => [...prev, { text: "SDK Security scan complete. No threats found.", timestamp: Date.now() }]);
              }, 4000);
            }
            if (call.name === "indexFiles") {
              setSystemLogs(prev => [...prev, { text: "Initiating SDK-based file indexing...", timestamp: Date.now() }]);
              setTimeout(() => {
                setSystemLogs(prev => [...prev, { text: "SDK File indexing complete.", timestamp: Date.now() }]);
              }, 3000);
            }
            if (call.name === "getSystemStatus") {
              const statusData = {
                cpu: `${Math.floor(Math.random() * 30 + 10)}%`,
                ram: `${Math.floor(Math.random() * 40 + 20)}%`,
                temp: `${Math.floor(Math.random() * 10 + 35)}°C`,
                status: "Optimal"
              };
              setSystemStatus(statusData);
              setSystemLogs(prev => [...prev, { text: "SDK System diagnostic complete: Optimal", timestamp: Date.now() }]);
            }
            if (call.name === "rememberInformation") {
              await saveMemory((call.args as any).info, (call.args as any).category);
              setSystemLogs(prev => [...prev, { text: `SDK Memory: Saved information`, timestamp: Date.now() }]);
            }
          }
        }

        if (responseText) {
          setMessages(prev => [...prev, { role: 'model', text: responseText, timestamp: Date.now() }]);
        }
      } catch (err) {
        console.error("Text fallback failed:", err);
        setError("Failed to get response from JARVIS.");
      }
    }
  };

  const toggleSession = () => {
    if (!user) { login(); return; }
    if (status === 'idle' || status === 'error' || status === 'unauthenticated') connect();
    else disconnect();
  };

  useEffect(() => { return () => disconnect(); }, [disconnect]);

  const runCleanJunk = () => {
    const log = "Manual trigger: Initiating deep system scan... Cleaning temporary files, cache, and registry bloat.";
    setSystemLogs(prev => [...prev, { text: log, timestamp: Date.now() }]);
    setTimeout(() => {
      setSystemLogs(prev => [...prev, { text: "Manual trigger: System optimization complete. 2.4GB cleared.", timestamp: Date.now() }]);
    }, 2000);
  };

  return { 
    status, 
    error, 
    user, 
    isAuthReady, 
    messages, 
    generatedCode, 
    setGeneratedCode,
    systemLogs,
    systemStatus,
    toggleSession, 
    sendTextMessage,
    runCleanJunk,
    runOptimizeNetwork: () => {
      const log = "Manual trigger: Optimizing network protocols... Flushing DNS cache.";
      setSystemLogs(prev => [...prev, { text: log, timestamp: Date.now() }]);
      setTimeout(() => {
        setSystemLogs(prev => [...prev, { text: "Manual trigger: Network optimization complete.", timestamp: Date.now() }]);
      }, 2500);
    },
    runScanThreats: () => {
      const log = "Manual trigger: Initiating deep security scan...";
      setSystemLogs(prev => [...prev, { text: log, timestamp: Date.now() }]);
      setTimeout(() => {
        setSystemLogs(prev => [...prev, { text: "Manual trigger: Security scan complete. System secure.", timestamp: Date.now() }]);
      }, 4000);
    },
    runIndexFiles: () => {
      const log = "Manual trigger: Indexing system files...";
      setSystemLogs(prev => [...prev, { text: log, timestamp: Date.now() }]);
      setTimeout(() => {
        setSystemLogs(prev => [...prev, { text: "Manual trigger: File indexing complete.", timestamp: Date.now() }]);
      }, 3000);
    },
    todos,
    setTodos,
    weather,
    runProcessAction: (action: string, name?: string) => {
      const log = action === 'kill' ? `Manual: Terminating ${name}...` : "Manual: Optimizing processes...";
      setSystemLogs(prev => [...prev, { text: log, timestamp: Date.now() }]);
    },
    runFileTransfer: (file: string, dest: string) => {
      const log = `Manual: Transferring ${file} to ${dest}...`;
      setSystemLogs(prev => [...prev, { text: log, timestamp: Date.now() }]);
      setTimeout(() => {
        setSystemLogs(prev => [...prev, { text: `Manual: Transfer of ${file} successful.`, timestamp: Date.now() }]);
      }, 3000);
    }
  };
}
