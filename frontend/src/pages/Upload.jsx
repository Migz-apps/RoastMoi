import React, { useState, useEffect } from 'react';
import { 
  Upload as UploadIcon, 
  Image as ImageIcon, 
  Sparkles, 
  Loader2, 
  RefreshCcw, 
  Globe, 
  Users, 
  Ghost,
  ChevronDown
} from 'lucide-react';

const Upload = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [statusIndex, setStatusIndex] = useState(0);
  const [selectedTarget, setSelectedTarget] = useState("Global Feed");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [showTargetDropdown, setShowTargetDropdown] = useState(false);

  // Mock groups - in a real app, these would come from your database
  const myCircles = ["Global Feed", "Dev Squad 💻", "Family Roasts 🍗", "Basketball Team 🏀"];

  const statusMessages = [
    "Scanning for insecurities...",
    "Analyzing questionable fashion choices...",
    "Consulting the council of haters...",
    "Generating maximum emotional damage...",
    "Finalizing the roast..."
  ];

  useEffect(() => {
    let interval;
    if (isAnalyzing) {
      interval = setInterval(() => {
        setStatusIndex((prev) => (prev < statusMessages.length - 1 ? prev + 1 : prev));
      }, 800);
    }
    return () => clearInterval(interval);
  }, [isAnalyzing]);

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setStatusIndex(0);
    
    // Simulate API delay
    setTimeout(() => {
      setIsAnalyzing(false);
      alert(`Roast posted to ${selectedTarget}! ${isAnonymous ? "You are currently a ghost." : "Your identity is visible."}`);
    }, 4500);
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-6 animate-in fade-in slide-in-from-bottom-6 duration-700">
      <div className="text-center mb-10">
        <h1 className="text-5xl font-black italic tracking-tighter text-[var(--accent)]">GET ROASTED</h1>
        <p className="text-[10px] font-bold opacity-40 uppercase tracking-[0.4em] mt-3">Sacrifice your dignity to the AI</p>
      </div>

      {/* Target & Privacy Selection Row */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        {/* Circle Selector */}
        <div className="flex-1 relative">
          <button 
            onClick={() => setShowTargetDropdown(!showTargetDropdown)}
            className="w-full flex items-center justify-between px-6 py-5 bg-[var(--card)] rounded-[2rem] shadow-sm hover:bg-indigo-50/50 dark:hover:bg-white/5 transition-all outline-none"
          >
            <div className="flex items-center gap-3">
              {selectedTarget === "Global Feed" ? <Globe size={18} className="text-[var(--accent)]" /> : <Users size={18} className="text-[var(--accent)]" />}
              <span className="text-xs font-black uppercase tracking-widest">{selectedTarget}</span>
            </div>
            <ChevronDown size={18} className={`transition-transform duration-300 ${showTargetDropdown ? 'rotate-180' : ''}`} />
          </button>

          {showTargetDropdown && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-[var(--card)] rounded-[2rem] shadow-2xl border border-indigo-500/10 z-[100] overflow-hidden animate-in fade-in slide-in-from-top-2">
              {myCircles.map((circle) => (
                <button
                  key={circle}
                  onClick={() => {
                    setSelectedTarget(circle);
                    setShowTargetDropdown(false);
                  }}
                  className="w-full px-8 py-4 text-left text-xs font-bold hover:bg-indigo-50 dark:hover:bg-white/5 transition-colors border-b border-indigo-50/50 last:border-none"
                >
                  {circle}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Anonymity Toggle */}
        <button 
          onClick={() => setIsAnonymous(!isAnonymous)}
          className={`flex-1 flex items-center justify-center gap-3 px-6 py-5 rounded-[2rem] border-2 transition-all
            ${isAnonymous 
              ? 'bg-slate-800 border-slate-800 text-white' 
              : 'bg-[var(--card)] border-transparent text-[var(--text)] hover:border-indigo-500/20'}`}
        >
          <Ghost size={18} className={isAnonymous ? 'animate-pulse' : 'opacity-40'} />
          <span className="text-xs font-black uppercase tracking-widest">
            {isAnonymous ? "Ghost Posting" : "Posting as Me"}
          </span>
        </button>
      </div>

      {/* Upload Zone */}
      <div className="bg-[var(--card)] rounded-[3rem] p-4 shadow-2xl shadow-indigo-500/5 transition-all">
        <div className={`border-4 border-dashed rounded-[2.5rem] p-12 flex flex-col items-center justify-center group transition-all duration-500 
          ${isAnalyzing ? 'border-[var(--accent)] bg-indigo-50/30 dark:bg-white/5' : 'border-indigo-50 dark:border-white/5 hover:border-[var(--accent)]/20 cursor-pointer'}`}>
          
          <div className={`w-20 h-20 rounded-3xl flex items-center justify-center text-[var(--accent)] mb-6 transition-all duration-500
            ${isAnalyzing ? 'bg-white dark:bg-black/40 rotate-180 shadow-inner' : 'bg-indigo-50 dark:bg-white/5 group-hover:scale-110 shadow-sm'}`}>
            {isAnalyzing ? <RefreshCcw size={32} className="animate-spin" /> : <UploadIcon size={32} />}
          </div>

          <h2 className="text-xl font-black mb-2">
            {isAnalyzing ? "Hold tight..." : "Drop your face here"}
          </h2>
          <p className="text-sm opacity-40 font-medium text-center max-w-[200px]">
            {isAnalyzing ? statusMessages[statusIndex] : "PNG, JPG or WEBP (Max 10MB)"}
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-8 grid grid-cols-2 gap-4">
        <button 
          disabled={isAnalyzing}
          className="flex items-center justify-center gap-3 py-5 bg-[var(--card)] rounded-[2rem] font-bold text-sm hover:bg-indigo-50 dark:hover:bg-white/5 transition-all shadow-sm disabled:opacity-50"
        >
          <ImageIcon size={18} className="text-[var(--accent)]" />
          Camera Roll
        </button>
        <button 
          onClick={handleAnalyze}
          disabled={isAnalyzing}
          className="flex items-center justify-center gap-3 py-5 bg-[var(--accent)] text-white dark:text-black rounded-[2rem] font-black text-sm hover:brightness-110 active:scale-[0.98] transition-all shadow-xl shadow-indigo-500/20 disabled:grayscale disabled:cursor-wait"
        >
          {isAnalyzing ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
          {isAnalyzing ? "COOKING..." : "AI ANALYZE"}
        </button>
      </div>

      <p className="text-center mt-8 text-[10px] font-bold opacity-20 uppercase tracking-[0.3em]">
        By uploading, you agree to the RoastMoi Rules of Engagement
      </p>
    </div>
  );
};

export default Upload;