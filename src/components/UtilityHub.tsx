import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Clock, Cloud, CheckCircle2, Calculator, Trash2, Plus, ListTodo, Timer, Play, Pause, RotateCcw, LineChart as ChartIcon, Music2, Share2, Facebook, Instagram, MessageCircle, Video, Upload, Volume2, SkipBack, SkipForward } from 'lucide-react';
import { cn } from '../lib/utils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import * as math from 'mathjs';

interface UtilityHubProps {
  isOpen: boolean;
  onClose: () => void;
  todos: { id: string, text: string, completed: boolean }[];
  setTodos: React.Dispatch<React.SetStateAction<{ id: string, text: string, completed: boolean }[]>>;
  weather: { temp: string, condition: string, city: string } | null;
}

export const UtilityHub: React.FC<UtilityHubProps> = ({ isOpen, onClose, todos, setTodos, weather }) => {
  const [activeTab, setActiveTab] = useState<'todo' | 'calc' | 'info' | 'timer' | 'graph' | 'music' | 'social'>('info');
  const [todoInput, setTodoInput] = useState('');
  const [calcInput, setCalcInput] = useState('');
  const [calcHistory, setCalcHistory] = useState<string[]>([]);
  const [nepaliDate, setNepaliDate] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());

  // Graph State
  const [graphEquation, setGraphEquation] = useState('x^2');
  const [graphData, setGraphData] = useState<{x: number, y: number}[]>([]);

  // Music Player State
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioData, setAudioData] = useState<number[]>(new Array(32).fill(0));
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    if (activeTab === 'music' && isPlaying && audioRef.current) {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = audioContext.createMediaElementSource(audioRef.current);
      const analyzer = audioContext.createAnalyser();
      analyzer.fftSize = 64;
      source.connect(analyzer);
      analyzer.connect(audioContext.destination);
      analyzerRef.current = analyzer;

      const updateBuffer = () => {
        const bufferLength = analyzer.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyzer.getByteFrequencyData(dataArray);
        setAudioData(Array.from(dataArray).map(v => (v / 255) * 100));
        animationRef.current = requestAnimationFrame(updateBuffer);
      };
      updateBuffer();

      return () => {
        if (animationRef.current) cancelAnimationFrame(animationRef.current);
        audioContext.close();
      };
    }
  }, [isPlaying, activeTab]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAudioFile(file);
      const url = URL.createObjectURL(file);
      setAudioUrl(url);
      setIsPlaying(false);
    }
  };

  // Timer State
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [timerInput, setTimerInput] = useState('00:00:00');

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      // Notification logic
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("JARVIS: Timer Complete", { body: "Your countdown has finished." });
      } else {
        alert("JARVIS: Timer Complete!");
      }
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Simple mock Nepali date calculation (BS is approx 56.7 years ahead)
    const now = new Date();
    const bsYear = now.getFullYear() + 56;
    const bsMonth = (now.getMonth() + 4) % 12 + 1;
    const bsDay = (now.getDate() + 15) % 30 + 1;
    const months = ["Baisakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin", "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"];
    setNepaliDate(`${bsDay} ${months[bsMonth-1]}, ${bsYear} BS`);
  }, []);

  useEffect(() => {
    if (activeTab === 'graph') {
      try {
        const data = [];
        const expr = math.compile(graphEquation);
        for (let x = -10; x <= 10; x += 0.5) {
          data.push({ x, y: expr.evaluate({ x }) });
        }
        setGraphData(data);
      } catch (e) {
        console.error("Graph error", e);
      }
    }
  }, [graphEquation, activeTab]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    // Removed old simulated analysis
    return () => clearInterval(interval);
  }, [activeTab]);

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (todoInput.trim()) {
      setTodos([...todos, { id: Date.now().toString(), text: todoInput, completed: false }]);
      setTodoInput('');
    }
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  const handleCalc = (val: string) => {
    if (val === '=') {
      try {
        const result = math.evaluate(calcInput).toString();
        setCalcHistory(prev => [calcInput + ' = ' + result, ...prev].slice(0, 5));
        setCalcInput(result);
      } catch {
        setCalcInput('Syntax Error');
      }
    } else if (val === 'AC') {
      setCalcInput('');
    } else if (val === 'DEL') {
      setCalcInput(prev => prev.slice(0, -1));
    } else if (val === 'Ans') {
      setCalcInput(prev => prev + (calcHistory[0]?.split('=')[1]?.trim() || '0'));
    } else if (['sin', 'cos', 'tan', 'log', 'sqrt', 'abs', 'fact'].includes(val)) {
      setCalcInput(prev => prev + val + '(');
    } else if (val === 'pi') {
      setCalcInput(prev => prev + 'pi');
    } else if (val === 'e') {
      setCalcInput(prev => prev + 'e');
    } else {
      setCalcInput(prev => prev + val);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8"
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xl" onClick={onClose} />
          
          <motion.div 
            className="relative w-full max-w-4xl h-[80vh] bg-[#0a0b10] border border-white/10 rounded-[2rem] overflow-hidden flex flex-col shadow-[0_0_100px_rgba(0,0,0,0.5)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between bg-white/5">
              <div className="flex items-center gap-4">
                <div className="w-3 h-3 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_15px_#22d3ee]" />
                <h2 className="text-sm font-black tracking-[0.4em] text-cyan-400 uppercase">Neural Utility Hub</h2>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <X size={24} className="text-zinc-500" />
              </button>
            </div>

            {/* Sidebar / Tabs */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
              <div className="w-full md:w-20 border-b md:border-b-0 md:border-r border-white/5 flex md:flex-col items-center justify-around md:justify-start py-4 md:py-8 gap-8 bg-black/20">
                <button 
                  onClick={() => setActiveTab('info')}
                  className={cn("p-3 rounded-2xl transition-all", activeTab === 'info' ? "bg-cyan-400 text-black shadow-[0_0_20px_rgba(34,211,238,0.4)]" : "text-zinc-500 hover:text-white")}
                >
                  <Calendar size={24} />
                </button>
                <button 
                  onClick={() => setActiveTab('todo')}
                  className={cn("p-3 rounded-2xl transition-all", activeTab === 'todo' ? "bg-cyan-400 text-black shadow-[0_0_20px_rgba(34,211,238,0.4)]" : "text-zinc-500 hover:text-white")}
                >
                  <ListTodo size={24} />
                </button>
                <button 
                  onClick={() => setActiveTab('calc')}
                  className={cn("p-3 rounded-2xl transition-all", activeTab === 'calc' ? "bg-cyan-400 text-black shadow-[0_0_20px_rgba(34,211,238,0.4)]" : "text-zinc-500 hover:text-white")}
                >
                  <Calculator size={24} />
                </button>
                <button 
                  onClick={() => setActiveTab('timer')}
                  className={cn("p-3 rounded-2xl transition-all", activeTab === 'timer' ? "bg-cyan-400 text-black shadow-[0_0_20px_rgba(34,211,238,0.4)]" : "text-zinc-500 hover:text-white")}
                >
                  <Timer size={24} />
                </button>
                <button 
                  onClick={() => setActiveTab('graph')}
                  className={cn("p-3 rounded-2xl transition-all", activeTab === 'graph' ? "bg-cyan-400 text-black shadow-[0_0_20px_rgba(34,211,238,0.4)]" : "text-zinc-500 hover:text-white")}
                >
                  <ChartIcon size={24} />
                </button>
                <button 
                  onClick={() => setActiveTab('music')}
                  className={cn("p-3 rounded-2xl transition-all", activeTab === 'music' ? "bg-cyan-400 text-black shadow-[0_0_20px_rgba(34,211,238,0.4)]" : "text-zinc-500 hover:text-white")}
                >
                  <Music2 size={24} />
                </button>
                <button 
                  onClick={() => setActiveTab('social')}
                  className={cn("p-3 rounded-2xl transition-all", activeTab === 'social' ? "bg-cyan-400 text-black shadow-[0_0_20px_rgba(34,211,238,0.4)]" : "text-zinc-500 hover:text-white")}
                >
                  <Share2 size={24} />
                </button>
              </div>

              {/* Content Area */}
              <div className="flex-1 overflow-y-auto p-6 md:p-10 scrollbar-hide">
                {activeTab === 'info' && (
                  <div className="space-y-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="bg-white/5 p-8 rounded-[2rem] border border-white/5 space-y-6">
                        <div className="flex items-center gap-3 text-cyan-400">
                          <Calendar size={20} />
                          <span className="text-[10px] font-black uppercase tracking-widest">Nepali Calendar</span>
                        </div>
                        <div className="space-y-1">
                          <div className="text-4xl font-light text-white">{nepaliDate}</div>
                          <div className="text-xs font-mono text-zinc-500 uppercase tracking-widest">Bikram Sambat (BS)</div>
                        </div>
                      </div>
                      <div className="bg-white/5 p-8 rounded-[2rem] border border-white/5 space-y-6">
                        <div className="flex items-center gap-3 text-blue-400">
                          <Clock size={20} />
                          <span className="text-[10px] font-black uppercase tracking-widest">Current Time</span>
                        </div>
                        <div className="space-y-1">
                          <div className="text-4xl font-light text-white">
                            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </div>
                          <div className="text-xs font-mono text-zinc-500 uppercase tracking-widest">GMT {currentTime.getTimezoneOffset() / -60}</div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 p-8 rounded-[2rem] border border-white/5 flex flex-col md:flex-row items-center justify-between gap-8">
                      <div className="flex items-center gap-6">
                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center">
                          <Cloud size={40} className="text-cyan-400 animate-pulse" />
                        </div>
                        <div className="space-y-1">
                          <div className="text-5xl font-light text-white">{weather?.temp || '24°C'}</div>
                          <div className="text-sm font-mono text-cyan-400 uppercase tracking-widest">{weather?.condition || 'Partly Cloudy'}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-medium text-white">{weather?.city || 'Kathmandu, Nepal'}</div>
                        <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-1">Atmospheric Sync Active</div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'todo' && (
                  <div className="max-w-2xl mx-auto space-y-8">
                    <form onSubmit={addTodo} className="relative">
                      <input 
                        type="text" 
                        value={todoInput}
                        onChange={(e) => setTodoInput(e.target.value)}
                        placeholder="Add a new neural task..."
                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-sm focus:outline-none focus:border-cyan-400/50 transition-all font-mono text-white placeholder:text-zinc-700"
                      />
                      <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-cyan-400 rounded-xl text-black hover:bg-cyan-300 transition-all">
                        <Plus size={20} />
                      </button>
                    </form>

                    <div className="space-y-3">
                      {todos.length === 0 ? (
                        <div className="text-center py-20 text-zinc-800">
                          <ListTodo size={48} className="mx-auto mb-4 opacity-10" />
                          <p className="text-[10px] font-mono uppercase tracking-widest opacity-30">No tasks in queue</p>
                        </div>
                      ) : (
                        todos.map(todo => (
                          <motion.div 
                            key={todo.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="group bg-white/5 p-4 rounded-2xl border border-white/5 flex items-center justify-between hover:bg-white/10 transition-all"
                          >
                            <div className="flex items-center gap-4">
                              <button 
                                onClick={() => toggleTodo(todo.id)}
                                className={cn("w-6 h-6 rounded-lg border flex items-center justify-center transition-all", todo.completed ? "bg-cyan-400 border-cyan-400 text-black" : "border-white/20 text-transparent")}
                              >
                                <CheckCircle2 size={16} />
                              </button>
                              <span className={cn("text-sm font-mono transition-all", todo.completed ? "text-zinc-600 line-through" : "text-white")}>
                                {todo.text}
                              </span>
                            </div>
                            <button onClick={() => deleteTodo(todo.id)} className="p-2 text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                              <Trash2 size={18} />
                            </button>
                          </motion.div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'calc' && (
                  <div className="max-w-md mx-auto bg-[#c4c9cc] p-6 rounded-[2.5rem] border-4 border-[#8e9499] shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                    {/* Screen */}
                    <div className="bg-[#9ea7a1] p-4 rounded-lg mb-6 shadow-inner border-2 border-[#7a827d]">
                      <div className="text-[8px] font-mono text-black/40 uppercase tracking-tighter mb-1 flex justify-between">
                        <span>CASIO fx-991ES PLUS</span>
                        <span>NATURAL-V.P.A.M.</span>
                      </div>
                      <div className="h-16 flex flex-col justify-end items-end overflow-hidden">
                        <div className="text-[10px] font-mono text-black/60 truncate w-full text-left">{calcHistory[0] || ''}</div>
                        <div className="text-3xl font-mono text-black tracking-tighter truncate w-full text-right">{calcInput || '0'}</div>
                      </div>
                    </div>

                    {/* Buttons */}
                    <div className="grid grid-cols-5 gap-2">
                      {/* Function Keys */}
                      {['sin', 'cos', 'tan', 'log', 'sqrt', 'abs', 'fact', '^', '(', ')'].map((btn) => (
                        <button
                          key={btn}
                          onClick={() => handleCalc(btn)}
                          className="h-8 rounded-md bg-[#3a3d40] text-white font-mono text-[10px] hover:bg-[#4a4d50] transition-all shadow-sm active:translate-y-0.5"
                        >
                          {btn}
                        </button>
                      ))}

                      {/* Number Pad & Ops */}
                      {['7', '8', '9', 'DEL', 'AC', '4', '5', '6', '*', '/', '1', '2', '3', '+', '-', '0', '.', 'pi', 'Ans', '='].map((btn) => (
                        <button
                          key={btn}
                          onClick={() => handleCalc(btn)}
                          className={cn(
                            "h-12 rounded-lg font-mono text-sm transition-all shadow-md active:translate-y-0.5",
                            btn === '=' ? "bg-[#3a3d40] text-white" : 
                            ['DEL', 'AC'].includes(btn) ? "bg-[#d15c5c] text-white hover:bg-[#e16c6c]" :
                            ['*', '/', '+', '-', 'pi', 'Ans'].includes(btn) ? "bg-[#e0e3e5] text-[#3a3d40] hover:bg-[#f0f3f5]" : 
                            "bg-[#f5f7f8] text-[#3a3d40] hover:bg-white font-bold"
                          )}
                        >
                          {btn}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'graph' && (
                  <div className="space-y-8">
                    <div className="bg-white/5 p-6 rounded-3xl border border-white/10">
                      <div className="flex flex-col md:flex-row items-center gap-4 mb-6">
                        <div className="flex items-center gap-2 flex-1 w-full">
                          <span className="text-cyan-400 font-mono text-lg">f(x) =</span>
                          <input 
                            type="text" 
                            value={graphEquation}
                            onChange={(e) => setGraphEquation(e.target.value)}
                            className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white font-mono focus:border-cyan-400 outline-none"
                          />
                        </div>
                        <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
                          {[
                            { label: 'x²', val: 'x^2' },
                            { label: 'sin', val: 'sin(x)' },
                            { label: 'exp', val: 'exp(x)' },
                            { label: 'log', val: 'log(x)' },
                            { label: 'poly', val: 'x^3 - 2x + 1' }
                          ].map(p => (
                            <button 
                              key={p.label}
                              onClick={() => setGraphEquation(p.val)}
                              className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-[10px] font-mono text-zinc-400 hover:text-cyan-400 hover:border-cyan-400/50 transition-all whitespace-nowrap"
                            >
                              {p.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="h-[400px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={graphData}>
                            <defs>
                              <linearGradient id="colorY" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                            <XAxis dataKey="x" stroke="#666" fontSize={10} axisLine={false} tickLine={false} />
                            <YAxis stroke="#666" fontSize={10} axisLine={false} tickLine={false} />
                            <Tooltip 
                              contentStyle={{ backgroundColor: '#0a0b10', border: '1px solid #333', borderRadius: '12px' }}
                              itemStyle={{ color: '#22d3ee' }}
                            />
                            <Area type="monotone" dataKey="y" stroke="#22d3ee" strokeWidth={3} fillOpacity={1} fill="url(#colorY)" animationDuration={1000} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                    <div className="text-center text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Advanced Neural Graphing Engine</div>
                  </div>
                )}

                {activeTab === 'music' && (
                  <div className="max-w-2xl mx-auto space-y-12 py-10">
                    <div className="flex flex-col items-center gap-8">
                      {/* Visualizer */}
                      <div className="flex items-end gap-1 h-40 w-full justify-center bg-black/20 rounded-3xl p-6 border border-white/5">
                        {audioData.map((val, i) => (
                          <motion.div 
                            key={i}
                            animate={{ height: `${Math.max(5, val)}%` }}
                            className="flex-1 bg-gradient-to-t from-cyan-600 to-cyan-400 rounded-full shadow-[0_0_15px_rgba(34,211,238,0.3)]"
                            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                          />
                        ))}
                      </div>

                      {/* Player Controls */}
                      <div className="w-full bg-white/5 p-8 rounded-[2.5rem] border border-white/10 space-y-8">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-cyan-400/10 rounded-2xl flex items-center justify-center border border-cyan-400/20">
                              <Music2 className="text-cyan-400" size={32} />
                            </div>
                            <div>
                              <div className="text-lg font-medium text-white truncate max-w-[200px]">
                                {audioFile ? audioFile.name : "No Track Selected"}
                              </div>
                              <div className="text-xs font-mono text-zinc-500 uppercase tracking-widest">Neural Audio Uplink</div>
                            </div>
                          </div>
                          <label className="cursor-pointer group">
                            <input type="file" accept="audio/*" onChange={handleFileChange} className="hidden" />
                            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-mono text-zinc-400 group-hover:text-white group-hover:border-white/20 transition-all">
                              <Upload size={14} />
                              <span>Load Local</span>
                            </div>
                          </label>
                        </div>

                        {audioUrl && (
                          <>
                            <audio 
                              ref={audioRef} 
                              src={audioUrl} 
                              onPlay={() => setIsPlaying(true)}
                              onPause={() => setIsPlaying(false)}
                              onEnded={() => setIsPlaying(false)}
                            />
                            <div className="flex flex-col items-center gap-6">
                              <div className="flex items-center gap-8">
                                <button className="text-zinc-500 hover:text-white transition-all"><SkipBack size={24} /></button>
                                <button 
                                  onClick={() => {
                                    if (audioRef.current) {
                                      if (isPlaying) audioRef.current.pause();
                                      else audioRef.current.play();
                                    }
                                  }}
                                  className="w-16 h-16 bg-cyan-400 rounded-full flex items-center justify-center text-black hover:scale-105 transition-all shadow-[0_0_30px_rgba(34,211,238,0.4)]"
                                >
                                  {isPlaying ? <Pause size={32} /> : <Play size={32} className="ml-1" />}
                                </button>
                                <button className="text-zinc-500 hover:text-white transition-all"><SkipForward size={24} /></button>
                              </div>
                              <div className="flex items-center gap-4 w-full max-w-xs">
                                <Volume2 size={18} className="text-zinc-500" />
                                <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
                                  <div className="h-full bg-cyan-400 w-2/3" />
                                </div>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'social' && (
                  <div className="max-w-2xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 py-10">
                    {[
                      { name: 'Facebook', icon: <Facebook />, color: 'text-blue-500', url: 'https://facebook.com' },
                      { name: 'Instagram', icon: <Instagram />, color: 'text-pink-500', url: 'https://instagram.com' },
                      { name: 'WhatsApp', icon: <MessageCircle />, color: 'text-green-500', url: 'https://web.whatsapp.com' },
                      { name: 'TikTok', icon: <Video />, color: 'text-white', url: 'https://tiktok.com' }
                    ].map((app) => (
                      <button 
                        key={app.name}
                        onClick={() => window.open(app.url, '_blank')}
                        className="bg-white/5 p-8 rounded-[2rem] border border-white/5 flex items-center justify-between group hover:bg-white/10 transition-all"
                      >
                        <div className="flex items-center gap-4">
                          <div className={cn("p-4 rounded-2xl bg-black/40", app.color)}>
                            {app.icon}
                          </div>
                          <span className="text-lg font-medium text-white">{app.name}</span>
                        </div>
                        <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center group-hover:border-cyan-400 transition-all">
                          <Plus size={20} className="text-zinc-500 group-hover:text-cyan-400" />
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {activeTab === 'timer' && (
                  <div className="max-w-md mx-auto space-y-12 py-10">
                    <div className="relative flex flex-col items-center justify-center">
                      <svg className="w-64 h-64 -rotate-90">
                        <circle
                          cx="128"
                          cy="128"
                          r="120"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="transparent"
                          className="text-white/5"
                        />
                        <motion.circle
                          cx="128"
                          cy="128"
                          r="120"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="transparent"
                          strokeDasharray="753.98"
                          initial={{ strokeDashoffset: 753.98 }}
                          animate={{ 
                            strokeDashoffset: timeLeft > 0 ? 753.98 * (1 - timeLeft / (parseInt(timerInput.split(':')[0]) * 3600 + parseInt(timerInput.split(':')[1]) * 60 + parseInt(timerInput.split(':')[2]) || 1)) : 753.98 
                          }}
                          className="text-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.5)]"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center space-y-2">
                        <div className="text-5xl font-mono font-light text-white tracking-tighter">
                          {Math.floor(timeLeft / 3600).toString().padStart(2, '0')}:
                          {Math.floor((timeLeft % 3600) / 60).toString().padStart(2, '0')}:
                          {(timeLeft % 60).toString().padStart(2, '0')}
                        </div>
                        <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.4em]">Neural Countdown</div>
                      </div>
                    </div>

                    <div className="space-y-8">
                      {!isRunning && timeLeft === 0 && (
                        <div className="flex justify-center gap-4">
                          <input 
                            type="text" 
                            value={timerInput}
                            onChange={(e) => setTimerInput(e.target.value)}
                            placeholder="HH:MM:SS"
                            className="bg-white/5 border border-white/10 rounded-xl px-6 py-3 text-center font-mono text-white focus:outline-none focus:border-cyan-400/50"
                          />
                          <button 
                            onClick={() => {
                              const [h, m, s] = timerInput.split(':').map(Number);
                              const total = (h || 0) * 3600 + (m || 0) * 60 + (s || 0);
                              if (total > 0) {
                                setTimeLeft(total);
                                setIsRunning(true);
                              }
                            }}
                            className="bg-cyan-400 text-black px-8 py-3 rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-cyan-300 transition-all"
                          >
                            Start
                          </button>
                        </div>
                      )}

                      {(isRunning || timeLeft > 0) && (
                        <div className="flex justify-center gap-6">
                          <button 
                            onClick={() => setIsRunning(!isRunning)}
                            className={cn("p-4 rounded-full transition-all", isRunning ? "bg-amber-400/20 text-amber-400" : "bg-cyan-400 text-black")}
                          >
                            {isRunning ? <Pause size={24} /> : <Play size={24} />}
                          </button>
                          <button 
                            onClick={() => {
                              setIsRunning(false);
                              setTimeLeft(0);
                            }}
                            className="p-4 rounded-full bg-white/5 text-zinc-500 hover:text-white transition-all"
                          >
                            <RotateCcw size={24} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
