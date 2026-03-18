import React from 'react';
import { AlertTriangle, X, ShieldAlert } from 'lucide-react';

const ReportModal = ({ isOpen, onClose, targetName }) => {
  if (!isOpen) return null;

  const reasons = [
    "Harassment / Hate Speech",
    "Leaking Personal Info (Doxxing)",
    "Content Involving Minors",
    "Extreme Aggression",
    "Spam / Bot Activity"
  ];

  const submitReport = (reason) => {
    alert(`Report filed for ${targetName} under "${reason}". Our mods will review the carnage.`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-md p-6 animate-in fade-in duration-300">
      <div className="bg-[var(--card)] w-full max-w-[320px] p-8 rounded-[3rem] shadow-2xl border border-red-500/10">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2 text-red-500 font-black italic tracking-tighter">
            <ShieldAlert size={20} />
            <span>REPORT CONTENT</span>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-white/5 rounded-full opacity-40">
            <X size={20} />
          </button>
        </div>

        <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mb-4">Why are you reporting this?</p>
        
        <div className="space-y-2">
          {reasons.map((reason) => (
            <button 
              key={reason}
              onClick={() => submitReport(reason)}
              className="w-full py-4 px-5 text-left text-xs font-bold rounded-2xl bg-indigo-50/50 dark:bg-white/5 hover:bg-red-50 hover:text-red-500 transition-all border border-transparent hover:border-red-200"
            >
              {reason}
            </button>
          ))}
        </div>

        <button 
          onClick={onClose}
          className="w-full mt-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] opacity-30 hover:opacity-100 transition-opacity"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default ReportModal;