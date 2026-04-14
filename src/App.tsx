import React, { useState, useRef, useEffect } from 'react';
import { useJarvisLive } from './hooks/useJarvisLive';
import { Mic, MicOff, Sparkles, AlertCircle, Power, LogIn, User, Send, MessageSquare, X, Activity, Cpu, Database, Thermometer, ShieldCheck, LayoutGrid, FileUp, Terminal, Zap } from 'lucide-react';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { UtilityHub } from './components/UtilityHub';

export default function App() {
  const { 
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
    runOptimizeNetwork,
    runScanThreats,
    runIndexFiles,
    todos,
    setTodos,
    weather,
    runProcessAction,
    runFileTransfer
  } = useJarvisLive();
  const [inputText, setInputText] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [showWorkspace, setShowWorkspace] = useState(false);
  const [showControlPanel, setShowControlPanel] = useState(false);
  const [showUtilityHub, setShowUtilityHub] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [systemLogs]);

  useEffect(() => {
    if (generatedCode) setShowWorkspace(true);
  }, [generatedCode]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      sendTextMessage(inputText);
      setInputText('');
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'unauthenticated': return "Namaste! Please authorize me, Dipendra.";
      case 'idle': return "I'm here. What's on your mind, Dipendra?";
      case 'connecting': return "Connecting to your world...";
      case 'listening': return "I'm all ears...";
      case 'speaking': return "Just a second, thinking...";
      case 'error': return "Oops, something went wrong. Try again?";
      default: return "";
    }
  };

  if (!isAuthReady) {
    return (
      <div className="fixed inset-0 bg-[#050505] flex items-center justify-center text-cyan-500">
        <motion.div 
          animate={{ rotate: 360, scale: [1, 1.2, 1] }} 
          transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
        >
          <Sparkles size={64} className="drop-shadow-[0_0_15px_rgba(6,182,212,0.5)]" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#020202] flex flex-col items-center justify-between p-6 text-white overflow-hidden font-sans">
      
      {/* DYNAMIC STARRY NIGHT BACKGROUND WITH NEBULAE & AURORAS */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {/* Deep Space Base */}
        <div className="absolute inset-0 bg-[#02040a]" />
        
        {/* Shifting Nebulae */}
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.6, 0.3],
            x: [0, 50, 0],
            y: [0, 30, 0],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[-20%] left-[-10%] w-[80%] h-[80%] rounded-full bg-indigo-900/30 blur-[140px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1.2, 1, 1.2],
            opacity: [0.2, 0.5, 0.2],
            x: [0, -40, 0],
            y: [0, -20, 0],
          }}
          transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[-20%] right-[-10%] w-[80%] h-[80%] rounded-full bg-purple-900/20 blur-[140px]" 
        />
        <motion.div 
          animate={{ 
            opacity: [0.1, 0.3, 0.1],
            rotate: [0, 360],
          }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          className="absolute top-[20%] left-[20%] w-[60%] h-[60%] rounded-full bg-cyan-900/10 blur-[160px]" 
        />

        {/* Dynamic Auroras */}
        <motion.div 
          animate={{ 
            x: ['-100%', '100%'],
            opacity: [0, 0.4, 0],
            skewX: [20, -20, 20]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-0 left-0 w-[200%] h-[40%] bg-gradient-to-b from-cyan-500/10 via-emerald-500/5 to-transparent blur-[80px] -rotate-12"
        />
        <motion.div 
          animate={{ 
            x: ['100%', '-100%'],
            opacity: [0, 0.3, 0],
            skewX: [-15, 15, -15]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut", delay: 5 }}
          className="absolute bottom-0 left-0 w-[200%] h-[50%] bg-gradient-to-t from-purple-500/10 via-blue-500/5 to-transparent blur-[100px] rotate-6"
        />

        {/* Star Field */}
        {[...Array(150)].map((_, i) => (
          <motion.div
            key={`star-${i}`}
            initial={{ 
              left: `${Math.random() * 100}%`, 
              top: `${Math.random() * 100}%`,
              scale: Math.random() * 0.5 + 0.2,
              opacity: Math.random() * 0.7
            }}
            animate={{ 
              opacity: [0.2, 0.8, 0.2],
              scale: [null, Math.random() * 1.2, null]
            }}
            transition={{ 
              duration: 3 + Math.random() * 5, 
              repeat: Infinity, 
              ease: "easeInOut",
              delay: Math.random() * 5
            }}
            className="absolute w-1 h-1 bg-white rounded-full blur-[0.5px]"
          />
        ))}

        {/* Distant Galaxies (Faint Glows) */}
        {[...Array(5)].map((_, i) => (
          <div 
            key={`galaxy-${i}`}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${Math.random() * 300 + 200}px`,
              height: `${Math.random() * 200 + 100}px`,
            }}
            className="absolute bg-white/5 blur-[100px] rounded-full rotate-45"
          />
        ))}

        {/* Subtle Tech Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_0%,rgba(0,0,0,0.4)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:100px_100px]" />
      </div>

      {/* User Info */}
      {user && (
        <div className="absolute top-4 right-4 md:top-6 md:right-8 z-50 flex items-center gap-3 bg-black/40 backdrop-blur-xl px-3 py-1.5 md:px-4 md:py-2 rounded-full border border-white/5 shadow-2xl">
          <span className="text-[9px] md:text-[10px] font-bold text-cyan-400 uppercase tracking-[0.2em]">{user.displayName}</span>
          <img src={user.photoURL || ''} alt="User" className="w-5 h-5 md:w-6 md:h-6 rounded-full border border-cyan-500/30" referrerPolicy="no-referrer" />
        </div>
      )}

      {/* Header */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="z-10 text-center mt-4 md:mt-8"
      >
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="h-[1px] w-8 md:w-12 bg-gradient-to-r from-transparent to-cyan-500/50" />
          <span className="text-[8px] md:text-[10px] font-black tracking-[0.4em] md:tracking-[0.6em] text-cyan-400 uppercase">Neural Interface v2.5</span>
          <div className="h-[1px] w-8 md:w-12 bg-gradient-to-l from-transparent to-cyan-500/50" />
        </div>
        <h1 className="text-5xl md:text-7xl font-black tracking-tighter flex items-center justify-center gap-4 md:gap-6 text-transparent bg-clip-text bg-gradient-to-b from-white to-white/40">
          JARVIS
          <motion.div
            animate={{ 
              boxShadow: ["0 0 10px #06b6d4", "0 0 30px #06b6d4", "0 0 10px #06b6d4"],
              scale: [1, 1.2, 1]
            }}
            transition={{ repeat: Infinity, duration: 3 }}
            className="w-3 h-3 md:w-4 md:h-4 bg-cyan-400 rounded-full"
          />
        </h1>
        <p className={cn(
          "text-[10px] md:text-xs mt-4 md:mt-6 font-mono tracking-[0.3em] md:tracking-[0.4em] transition-all duration-700 uppercase px-4",
          status === 'error' ? "text-red-500" : "text-cyan-400/50"
        )}>
          {error || getStatusText()}
        </p>
      </motion.div>

      {/* System Logs (Left Side) */}
      <div className="absolute left-8 top-1/2 -translate-y-1/2 w-72 h-[450px] hidden xl:flex flex-col gap-4 z-20">
        <div className="flex items-center gap-3 text-[10px] font-black text-cyan-400/40 uppercase tracking-[0.3em] pl-2">
          <Activity size={14} className="animate-pulse" />
          Neural Uplink Stream
        </div>
        <div className="flex-1 bg-black/40 backdrop-blur-2xl border border-white/5 rounded-2xl p-5 overflow-y-auto scrollbar-hide flex flex-col gap-3 shadow-2xl">
          {systemLogs.length === 0 && (
            <div className="h-full flex items-center justify-center">
              <div className="text-[10px] font-mono text-cyan-500/20 italic tracking-widest animate-pulse">Awaiting neural sync...</div>
            </div>
          )}
          {systemLogs.map((log, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-[10px] font-mono text-cyan-400/70 leading-relaxed group"
            >
              <span className="text-cyan-500/30 mr-2 font-bold">[{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]</span>
              <span className="group-hover:text-cyan-300 transition-colors">{log.text}</span>
            </motion.div>
          ))}
          <div ref={logsEndRef} />
        </div>
      </div>

      {/* Main Content: Neural Core */}
      <div className="flex-1 flex flex-col items-center justify-center relative z-10 w-full">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative"
        >
          {/* Outer Tech Rings */}
          <div className="absolute inset-0 -m-16 border border-cyan-500/5 rounded-full animate-[spin_30s_linear_infinite]" />
          <div className="absolute inset-0 -m-12 border border-cyan-500/10 rounded-full animate-[spin_20s_linear_infinite_reverse]" />
          <div className="absolute inset-0 -m-8 border border-cyan-500/20 rounded-full animate-[spin_15s_linear_infinite]" />
          
          {/* Core Visualizer */}
          <div className={cn(
            "relative w-72 h-72 rounded-full flex items-center justify-center transition-all duration-1000 shadow-2xl",
            status === 'listening' ? "bg-cyan-400/5 scale-110" : 
            status === 'speaking' ? "bg-pink-400/5 scale-105" : "bg-black/40 backdrop-blur-sm"
          )}>
            {/* Glow Effects */}
            <div className={cn(
              "absolute inset-0 rounded-full blur-[80px] transition-all duration-1000",
              status === 'listening' ? "bg-cyan-400/20 opacity-100" :
              status === 'speaking' ? "bg-pink-400/20 opacity-100" : "bg-cyan-400/5 opacity-30"
            )} />

            {/* Central Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleSession}
              className={cn(
                "relative z-20 w-48 h-48 md:w-56 md:h-56 rounded-full border flex flex-col items-center justify-center transition-all duration-700 group overflow-hidden shadow-2xl",
                status === 'unauthenticated' ? "border-cyan-400 bg-cyan-400/10" :
                status === 'idle' || status === 'error' ? "border-white/10 bg-black/60 hover:border-cyan-400/50" :
                status === 'listening' ? "border-cyan-400 bg-cyan-400/20 shadow-[0_0_80px_rgba(34,211,238,0.3)]" :
                "border-pink-400 bg-pink-400/20 shadow-[0_0_80px_rgba(236,72,153,0.3)]"
              )}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              
              {status === 'unauthenticated' ? (
                <>
                  <LogIn className="text-cyan-400 mb-3 animate-bounce" size={32} />
                  <span className="text-[9px] font-black tracking-[0.3em] uppercase text-cyan-400">Authorize Uplink</span>
                </>
              ) : status === 'idle' || status === 'error' ? (
                <>
                  <Power className="text-cyan-400 mb-3 group-hover:scale-110 transition-transform duration-500" size={40} />
                  <span className="text-[9px] font-black tracking-[0.4em] uppercase text-cyan-400">Initiate Sync</span>
                </>
              ) : status === 'connecting' ? (
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 border-2 border-cyan-400/10 border-t-cyan-400 rounded-full animate-spin mb-4" />
                  <span className="text-[8px] font-black tracking-[0.5em] uppercase text-cyan-400 animate-pulse">Establishing Link</span>
                </div>
              ) : (
                <>
                  <div className="flex items-end gap-1.5 md:gap-2 mb-4 md:mb-6 h-8 md:h-10">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <motion.div
                        key={i}
                        animate={{ 
                          height: status === 'listening' ? [10, 36, 16, 44, 10] : [16, 24, 16]
                        }}
                        transition={{ 
                          repeat: Infinity, 
                          duration: 0.5, 
                          delay: i * 0.08,
                          ease: "easeInOut"
                        }}
                        className={cn(
                          "w-1 md:w-1.5 rounded-full shadow-lg",
                          status === 'listening' ? "bg-cyan-400" : "bg-pink-400"
                        )}
                      />
                    ))}
                  </div>
                  <span className={cn(
                    "text-[10px] md:text-[11px] font-black tracking-[0.5em] uppercase",
                    status === 'listening' ? "text-cyan-400" : "text-pink-400"
                  )}>
                    {status === 'listening' ? "Listening" : "Responding"}
                  </span>
                </>
              )}
            </motion.button>
          </div>
        </motion.div>

        {/* Status Indicators */}
        <div className="mt-16 flex flex-col items-center gap-4">
          <div className="flex items-center gap-8">
            <div className="flex flex-col items-center gap-1">
              <div className={cn("w-1.5 h-1.5 rounded-full", status !== 'unauthenticated' ? "bg-green-500 shadow-[0_0_10px_#22c55e]" : "bg-zinc-800")} />
              <span className="text-[8px] font-mono text-zinc-600 uppercase tracking-widest">Auth</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", status === 'listening' || status === 'speaking' ? "bg-cyan-400 shadow-[0_0_10px_#22d3ee]" : "bg-zinc-800")} />
              <span className="text-[8px] font-mono text-zinc-600 uppercase tracking-widest">Link</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className={cn("w-1.5 h-1.5 rounded-full", "bg-green-500 shadow-[0_0_10px_#22c55e]")} />
              <span className="text-[8px] font-mono text-zinc-600 uppercase tracking-widest">Core</span>
            </div>
          </div>
          <p className={cn(
            "text-[10px] font-bold tracking-[0.6em] uppercase transition-all duration-500",
            status === 'listening' ? "text-cyan-400" : 
            status === 'speaking' ? "text-pink-400" : "text-zinc-500"
          )}>
            {status === 'idle' ? "Neural Uplink Ready" : 
             status === 'listening' ? "Processing Audio Stream" :
             status === 'speaking' ? "Synthesizing Response" :
             status === 'error' ? "Critical System Failure" : "Uplink Offline"}
          </p>
        </div>
      </div>

      {/* Chat Interface */}
      <div className="w-full max-w-3xl z-30 mb-4 md:mb-8 px-4 md:px-6 flex flex-col items-center">
        <AnimatePresence>
          {(showChat || messages.length > 0) && (
            <motion.div
              initial={{ height: 0, opacity: 0, y: 20 }}
              animate={{ height: window.innerWidth < 768 ? 250 : 350, opacity: 1, y: 0 }}
              exit={{ height: 0, opacity: 0, y: 20 }}
              className="w-full bg-black/60 backdrop-blur-3xl border border-white/10 rounded-3xl mb-4 md:mb-6 flex flex-col overflow-hidden shadow-2xl"
            >
              <div className="px-4 py-3 md:px-6 md:py-4 border-b border-white/5 flex justify-between items-center bg-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_10px_#22d3ee]" />
                  <span className="text-[9px] md:text-[10px] font-black tracking-[0.4em] text-cyan-400 uppercase">Neural Communication Log</span>
                </div>
                <button onClick={() => setShowChat(false)} className="text-zinc-500 hover:text-white transition-colors">
                  <X size={18} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 md:space-y-8 scrollbar-hide">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-zinc-800 space-y-4">
                    <MessageSquare size={40} strokeWidth={1} className="opacity-10" />
                    <p className="text-[9px] font-mono uppercase tracking-[0.4em] opacity-30">No active neural streams</p>
                  </div>
                ) : (
                  messages.map((msg, i) => (
                    <motion.div 
                      key={i} 
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}
                    >
                      <div className={cn(
                        "max-w-[90%] md:max-w-[85%] p-4 md:p-5 rounded-2xl text-[12px] md:text-[13px] font-mono leading-relaxed border shadow-2xl relative group",
                        msg.role === 'user' 
                          ? "bg-cyan-400/10 border-cyan-400/20 text-cyan-50 rounded-tr-none" 
                          : "bg-white/5 border-white/10 text-zinc-300 rounded-tl-none"
                      )}>
                        <div className={cn(
                          "absolute -top-5 text-[7px] md:text-[8px] font-black uppercase tracking-[0.3em] opacity-40 transition-opacity group-hover:opacity-100",
                          msg.role === 'user' ? "right-0" : "left-0"
                        )}>
                          {msg.role === 'user' ? 'Dipendra' : 'Maya'}
                        </div>
                        {msg.text}
                      </div>
                    </motion.div>
                  ))
                )}
                <div ref={chatEndRef} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Persistent Input Bar */}
        <div className="w-full flex flex-col gap-3 md:gap-4">
          <form 
            onSubmit={handleSend} 
            className={cn(
              "relative flex items-center transition-all duration-700",
              !user ? "opacity-30 pointer-events-none" : "opacity-100"
            )}
          >
            <div className="absolute left-4 md:left-5 text-cyan-400/40">
              <Sparkles size={16} />
            </div>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={user ? "Transmit command to Maya..." : "Awaiting authorization..."}
              className="w-full bg-black/40 backdrop-blur-2xl border border-white/10 rounded-full pl-12 pr-14 md:pl-14 md:pr-16 py-4 md:py-5 text-xs md:text-sm focus:outline-none focus:border-cyan-400/40 transition-all font-mono text-cyan-50 placeholder:text-zinc-700 shadow-2xl"
            />
            <button 
              type="submit" 
              disabled={!inputText.trim()}
              className="absolute right-2 p-2.5 md:p-3 bg-cyan-400 rounded-full text-black hover:bg-cyan-300 transition-all disabled:opacity-20 shadow-lg"
            >
              <Send size={18} />
            </button>
          </form>

          {!user && (
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={toggleSession}
              className="w-full py-5 rounded-full bg-cyan-400 text-black font-black text-[11px] tracking-[0.5em] uppercase transition-all border border-cyan-300 shadow-[0_0_40px_rgba(34,211,238,0.2)]"
            >
              Establish Neural Link
            </motion.button>
          )}
        </div>
      </div>

      {/* Floating Action Buttons */}
      <div className="absolute bottom-6 right-6 md:bottom-10 md:right-10 z-50 flex flex-col gap-4 md:gap-5">
        <button 
          onClick={() => setShowUtilityHub(!showUtilityHub)}
          className={cn(
            "w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center transition-all duration-500 border shadow-2xl group",
            showUtilityHub ? "bg-blue-400 border-blue-300 text-black" : "bg-black/60 border-white/10 text-blue-400 hover:border-blue-400/50"
          )}
        >
          <LayoutGrid size={20} md:size={24} className={cn(showUtilityHub ? "" : "group-hover:scale-110 transition-transform")} />
        </button>
        <button 
          onClick={() => setShowControlPanel(!showControlPanel)}
          className={cn(
            "w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center transition-all duration-500 border shadow-2xl group",
            showControlPanel ? "bg-cyan-400 border-cyan-300 text-black" : "bg-black/60 border-white/10 text-cyan-400 hover:border-cyan-400/50"
          )}
        >
          <Activity size={20} md:size={24} className={cn(showControlPanel ? "" : "group-hover:scale-110 transition-transform")} />
        </button>
        {generatedCode && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            onClick={() => setShowWorkspace(!showWorkspace)}
            className={cn(
              "w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center transition-all duration-500 border shadow-2xl group",
              showWorkspace ? "bg-cyan-400 border-cyan-300 text-black" : "bg-black/60 border-white/10 text-cyan-400 hover:border-cyan-400/50"
            )}
          >
            <Sparkles size={20} md:size={24} className={cn(showWorkspace ? "" : "group-hover:scale-110 transition-transform")} />
          </motion.button>
        )}
        <button 
          onClick={() => setShowChat(!showChat)}
          className={cn(
            "w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center transition-all duration-500 border shadow-2xl group",
            showChat ? "bg-cyan-400 border-cyan-300 text-black" : "bg-black/60 border-white/10 text-cyan-400 hover:border-cyan-400/50"
          )}
        >
          {showChat ? <X size={20} md:size={24} /> : <MessageSquare size={20} md:size={24} className="group-hover:scale-110 transition-transform" />}
        </button>
      </div>

      {/* PC CONTROL PANEL OVERLAY */}
      <AnimatePresence>
        {showControlPanel && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, x: 50 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.9, x: 50 }}
            className="fixed right-4 bottom-24 md:right-28 md:bottom-10 w-[calc(100vw-2rem)] md:w-80 z-40 bg-[#0a0b10] border border-white/10 rounded-3xl flex flex-col overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.8)]"
          >
            <div className="px-6 py-5 border-b border-white/5 bg-black/40 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShieldCheck size={18} className="text-cyan-400" />
                <span className="text-[11px] font-black tracking-[0.3em] text-cyan-400 uppercase">System Core</span>
              </div>
              <button onClick={() => setShowControlPanel(false)} className="md:hidden">
                <X size={18} className="text-zinc-500" />
              </button>
            </div>
            
            <div className="p-6 space-y-8 overflow-y-auto max-h-[60vh] md:max-h-none scrollbar-hide">
              {/* System Stats Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-black/40 p-4 rounded-2xl border border-white/5 space-y-2">
                  <div className="flex items-center gap-2 text-zinc-500">
                    <Cpu size={14} />
                    <span className="text-[9px] font-black uppercase tracking-widest">CPU Load</span>
                  </div>
                  <div className="text-2xl font-mono font-light text-white">{systemStatus?.cpu || '12%'}</div>
                  <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: systemStatus?.cpu || '12%' }}
                      className="h-full bg-cyan-400" 
                    />
                  </div>
                </div>
                <div className="bg-black/40 p-4 rounded-2xl border border-white/5 space-y-2">
                  <div className="flex items-center gap-2 text-zinc-500">
                    <Database size={14} />
                    <span className="text-[9px] font-black uppercase tracking-widest">Memory</span>
                  </div>
                  <div className="text-2xl font-mono font-light text-white">{systemStatus?.ram || '34%'}</div>
                  <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: systemStatus?.ram || '34%' }}
                      className="h-full bg-blue-400" 
                    />
                  </div>
                </div>
              </div>

              {/* Real-time Protocols */}
              <div className="space-y-4">
                <span className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.3em] pl-1">Advanced Protocols</span>
                <div className="grid grid-cols-1 gap-3">
                  <button 
                    onClick={() => runProcessAction('optimize')}
                    className="w-full py-4 bg-purple-400/10 border border-purple-400/20 rounded-2xl flex items-center justify-between px-5 group hover:bg-purple-400/20 transition-all"
                  >
                    <div className="flex flex-col items-start text-left">
                      <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Process Manager</span>
                      <span className="text-[8px] text-purple-400/40 uppercase tracking-widest">Optimize active tasks</span>
                    </div>
                    <Terminal size={18} className="text-purple-400 group-hover:scale-110 transition-transform" />
                  </button>
                  <button 
                    onClick={() => runFileTransfer('Neural_Core.bin', 'Remote_Server_01')}
                    className="w-full py-4 bg-amber-400/10 border border-amber-400/20 rounded-2xl flex items-center justify-between px-5 group hover:bg-amber-400/20 transition-all"
                  >
                    <div className="flex flex-col items-start text-left">
                      <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest">File Transfer</span>
                      <span className="text-[8px] text-amber-400/40 uppercase tracking-widest">Secure encrypted uplink</span>
                    </div>
                    <FileUp size={18} className="text-amber-400 group-hover:-translate-y-1 transition-transform" />
                  </button>
                  <button 
                    onClick={() => runCleanJunk()}
                    className="w-full py-4 bg-cyan-400/10 border border-cyan-400/20 rounded-2xl flex items-center justify-between px-5 group hover:bg-cyan-400/20 transition-all"
                  >
                    <div className="flex flex-col items-start text-left">
                      <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">Clean Junk Files</span>
                      <span className="text-[8px] text-cyan-400/40 uppercase tracking-widest">Deep system optimization</span>
                    </div>
                    <Sparkles size={18} className="text-cyan-400 group-hover:rotate-12 transition-transform" />
                  </button>
                  <button 
                    onClick={() => runOptimizeNetwork()}
                    className="w-full py-4 bg-blue-400/10 border border-blue-400/20 rounded-2xl flex items-center justify-between px-5 group hover:bg-blue-400/20 transition-all"
                  >
                    <div className="flex flex-col items-start text-left">
                      <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Optimize Network</span>
                      <span className="text-[8px] text-blue-400/40 uppercase tracking-widest">Reset TCP/IP & DNS</span>
                    </div>
                    <Zap size={18} className="text-blue-400 group-hover:scale-110 transition-transform" />
                  </button>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-black/40 border-t border-white/5 flex justify-center">
              <span className="text-[8px] font-mono text-zinc-700 uppercase tracking-[0.4em]">Hardware Interface Active</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Utility Hub Overlay */}
      <UtilityHub 
        isOpen={showUtilityHub} 
        onClose={() => setShowUtilityHub(false)} 
        todos={todos}
        setTodos={setTodos}
        weather={weather}
      />

      {/* Workspace Overlay */}
      <AnimatePresence>
        {showWorkspace && generatedCode && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed inset-x-12 top-24 bottom-32 z-40 bg-black/80 backdrop-blur-3xl border border-white/10 rounded-3xl flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-8 py-5 border-b border-white/5 bg-black/40">
              <div className="flex items-center gap-4">
                <div className="w-2.5 h-2.5 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_10px_#22d3ee]" />
                <span className="text-[11px] font-black tracking-[0.4em] text-cyan-400 uppercase">Neural Workspace: {generatedCode.filename}</span>
              </div>
              <button 
                onClick={() => setShowWorkspace(false)}
                className="text-zinc-500 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <div className="flex-1 p-10 overflow-auto font-mono text-[13px] text-cyan-100/80 leading-relaxed scrollbar-hide">
              <pre className="whitespace-pre-wrap">{generatedCode.content}</pre>
            </div>
            <div className="px-8 py-4 border-t border-white/5 bg-black/40 flex justify-end gap-6">
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(generatedCode.content);
                }}
                className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.4em] hover:text-white transition-colors"
              >
                Copy Neural Data
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Decoration */}
      <div className="w-full flex justify-between items-center px-6 md:px-10 pb-4 md:pb-6 z-10">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className={cn("w-1 h-1 rounded-full", systemStatus ? "bg-green-500" : "bg-cyan-400")} />
            <span className="text-[7px] md:text-[8px] font-mono text-cyan-500/40 tracking-[0.3em] md:tracking-[0.4em] uppercase">
              CPU: {systemStatus?.cpu || 'NOMINAL'}
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <div className={cn("w-1 h-1 rounded-full", systemStatus ? "bg-green-500" : "bg-cyan-400")} />
            <span className="text-[7px] md:text-[8px] font-mono text-cyan-500/40 tracking-[0.3em] md:tracking-[0.4em] uppercase">
              RAM: {systemStatus?.ram || 'SECURE'}
            </span>
          </div>
        </div>
        <div className="text-[7px] md:text-[8px] font-mono text-cyan-500/40 tracking-[0.3em] md:tracking-[0.4em] uppercase">Neural OS v2.5.0-Live</div>
      </div>
    </div>
  );
}
