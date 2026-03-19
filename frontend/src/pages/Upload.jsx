import React, { useState, useEffect } from 'react';
import { Upload as UploadIcon, Sparkles, Loader2, RefreshCcw, Globe, Users, Ghost, ChevronDown } from 'lucide-react';
import api from '../api/axiosConfig';

const Upload = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [statusIndex, setStatusIndex] = useState(0);
  const [selectedTarget, setSelectedTarget] = useState({ name: "Global Feed", id: null });
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [showTargetDropdown, setShowTargetDropdown] = useState(false);
  const [file, setFile] = useState(null);
  const [circles, setCircles] = useState([]);

  const statusMessages = ["Scanning for insecurities...", "Analyzing questionable fashion...", "Consulting the haters...", "Generating damage...", "Finalizing roast..."];

  useEffect(() => {
    const fetchCircles = async () => {
      try {
        const res = await api.get('/groups/my-circles');
        setCircles([{ name: "Global Feed", id: null }, ...res.data]);
      } catch (e) { console.error("Circle fetch failed"); }
    };
    fetchCircles();
  }, []);

  useEffect(() => {
    let interval;
    if (isAnalyzing) {
      interval = setInterval(() => {
        setStatusIndex((prev) => (prev < statusMessages.length - 1 ? prev + 1 : prev));
      }, 800);
    }
    return () => clearInterval(interval);
  }, [isAnalyzing]);

  const handleAnalyze = async () => {
    if (!file) return alert("Select an image first!");
    setIsAnalyzing(true);
    setStatusIndex(0);

    const formData = new FormData();
    formData.append('image', file);
    formData.append('isAnonymous', isAnonymous);
    if (selectedTarget.id) formData.append('circleId', selectedTarget.id);

    try {
      const res = await api.post('/roasts/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert(`Roasted! AI said: ${res.data.roast}`);
      window.location.href = "/";
    } catch (err) {
      alert(err.response?.data?.error || "Error uploading.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-6">
      <div className="text-center mb-10">
        <h1 className="text-5xl font-black italic tracking-tighter text-[var(--accent)]">GET ROASTED</h1>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <button onClick={() => setShowTargetDropdown(!showTargetDropdown)} className="w-full flex items-center justify-between px-6 py-5 bg-[var(--card)] rounded-[2rem]">
            <div className="flex items-center gap-3">
              {selectedTarget.id === null ? <Globe size={18} className="text-[var(--accent)]" /> : <Users size={18} className="text-[var(--accent)]" />}
              <span className="text-xs font-black uppercase tracking-widest">{selectedTarget.name}</span>
            </div>
            <ChevronDown size={18} />
          </button>
          {showTargetDropdown && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-[var(--card)] rounded-[2rem] z-50 overflow-hidden shadow-2xl">
              {circles.map((c) => (
                <button key={c.id || 'global'} onClick={() => { setSelectedTarget(c); setShowTargetDropdown(false); }} className="w-full px-8 py-4 text-left text-xs font-bold hover:bg-white/5 border-b border-white/5">
                  {c.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <button onClick={() => setIsAnonymous(!isAnonymous)} className={`flex-1 flex items-center justify-center gap-3 px-6 py-5 rounded-[2rem] border-2 transition-all ${isAnonymous ? 'bg-slate-800 border-slate-800 text-white' : 'bg-[var(--card)] border-transparent'}`}>
          <Ghost size={18} className={isAnonymous ? 'animate-pulse' : 'opacity-40'} />
          <span className="text-xs font-black uppercase tracking-widest">{isAnonymous ? "Ghost Mode" : "Public Name"}</span>
        </button>
      </div>

      <div className="bg-[var(--card)] rounded-[3rem] p-4 shadow-2xl">
        <label className={`border-4 border-dashed rounded-[2.5rem] p-12 flex flex-col items-center justify-center cursor-pointer ${isAnalyzing ? 'border-[var(--accent)] animate-pulse' : 'border-white/5'}`}>
          <input type="file" className="hidden" onChange={(e) => setFile(e.target.files[0])} disabled={isAnalyzing} />
          <div className="w-20 h-20 rounded-3xl flex items-center justify-center text-[var(--accent)] bg-white/5 mb-6">
             {isAnalyzing ? <RefreshCcw size={32} className="animate-spin" /> : <UploadIcon size={32} />}
          </div>
          <h2 className="text-xl font-black mb-2">{file ? file.name : "Tap to Upload"}</h2>
          <p className="text-sm opacity-40 font-medium">{isAnalyzing ? statusMessages[statusIndex] : "PNG, JPG (Max 10MB)"}</p>
        </label>
      </div>

      <div className="mt-8">
        <button onClick={handleAnalyze} disabled={isAnalyzing || !file} className="w-full flex items-center justify-center gap-3 py-6 bg-[var(--accent)] text-white dark:text-black rounded-[2rem] font-black shadow-xl disabled:opacity-50">
          {isAnalyzing ? <Loader2 size={24} className="animate-spin" /> : <Sparkles size={24} />}
          {isAnalyzing ? "COOKING..." : "AI ANALYZE & POST"}
        </button>
      </div>
    </div>
  );
};

export default Upload;