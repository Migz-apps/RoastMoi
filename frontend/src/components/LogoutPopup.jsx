import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';

const LogoutPopup = ({ onConfirm, onCancel }) => {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    // Progress bar animation
    const interval = setInterval(() => {
      setProgress((prev) => Math.max(0, prev - (100 / 50))); // Smooth drop over 5s
    }, 100);

    const timer = setTimeout(() => {
      onCancel();
    }, 5000);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [onCancel]);

  return (
    <div className="absolute bottom-20 left-4 w-60 p-6 bg-[var(--card)] rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-white/10 animate-in fade-in zoom-in slide-in-from-bottom-4 duration-300 z-[100]">
      <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 text-center opacity-40">Leave the Arena?</p>
      
      <div className="flex gap-3">
        <button 
          onClick={onConfirm}
          className="flex-1 py-4 bg-red-500 text-white rounded-2xl flex items-center justify-center hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-red-500/20"
        >
          <Check size={20} strokeWidth={3} />
        </button>
        <button 
          onClick={onCancel}
          className="flex-1 py-4 bg-[var(--bg)] text-[var(--text)] rounded-2xl flex items-center justify-center hover:bg-gray-200 dark:hover:bg-white/10 active:scale-95 transition-all"
        >
          <X size={20} strokeWidth={3} />
        </button>
      </div>

      {/* Modern Countdown Loader */}
      <div className="mt-4 h-1 w-full bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
        <div 
          className="h-full bg-red-500/40 transition-all duration-100 ease-linear" 
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

export default LogoutPopup;