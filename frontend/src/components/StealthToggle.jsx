import React from 'react';
import { Ghost, Eye } from 'lucide-react';

const StealthToggle = ({ isStealth, onToggle }) => {
  return (
    <div className="flex items-center justify-between p-6 bg-indigo-50/30 dark:bg-black/20 rounded-[2rem] border border-transparent hover:border-indigo-500/10 transition-all">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${isStealth ? 'bg-slate-800 text-white' : 'bg-white dark:bg-white/5 text-[var(--accent)]'}`}>
          {isStealth ? <Ghost size={20} /> : <Eye size={20} />}
        </div>
        <div>
          <h4 className="font-black text-sm uppercase tracking-tight">Stealth Mode</h4>
          <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">Hide identity globally</p>
        </div>
      </div>
      
      <button 
        onClick={() => onToggle(!isStealth)}
        className={`w-14 h-8 rounded-full transition-all duration-500 flex items-center px-1 ${isStealth ? 'bg-slate-800 shadow-lg shadow-slate-900/50' : 'bg-indigo-200 dark:bg-white/10'}`}
      >
        <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-500 transform ${isStealth ? 'translate-x-6 bg-white text-slate-800' : 'translate-x-0 bg-[var(--accent)] text-white'}`}>
          {isStealth ? <Ghost size={12} strokeWidth={3} /> : <Eye size={12} strokeWidth={3} />}
        </div>
      </button>
    </div>
  );
};

export default StealthToggle;