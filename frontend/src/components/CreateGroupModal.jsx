import React from 'react';
import { X, Shield, Globe } from 'lucide-react';

const CreateGroupModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-md p-6 animate-in zoom-in duration-300">
      <div className="bg-[var(--card)] w-full max-w-md p-10 rounded-[3.5rem] shadow-2xl relative">
        <button onClick={onClose} className="absolute top-8 right-8 opacity-20 hover:opacity-100 transition-all">
          <X size={24} />
        </button>

        <h2 className="text-3xl font-black italic tracking-tighter mb-8 text-[var(--accent)]">NEW CIRCLE</h2>

        <div className="space-y-6">
          <div>
            <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-4 mb-2 block">Circle Name</label>
            <input 
              type="text" 
              placeholder="e.g. The Coffee Haters" 
              className="w-full bg-indigo-50/50 dark:bg-white/5 border-none rounded-2xl py-5 px-6 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button className="p-6 rounded-[2rem] border-2 border-[var(--accent)] bg-indigo-50/50 dark:bg-indigo-500/10 text-center flex flex-col items-center gap-2">
              <Shield size={20} className="text-[var(--accent)]" />
              <span className="text-[10px] font-black uppercase">Private</span>
            </button>
            <button className="p-6 rounded-[2rem] border-2 border-transparent bg-indigo-50/30 dark:bg-white/5 text-center flex flex-col items-center gap-2 opacity-50">
              <Globe size={20} />
              <span className="text-[10px] font-black uppercase">Public</span>
            </button>
          </div>

          <button 
            onClick={() => { alert('Circle Created!'); onClose(); }}
            className="w-full py-6 bg-[var(--text)] text-[var(--card)] rounded-3xl font-black text-sm tracking-[0.2em] shadow-xl hover:scale-[1.02] active:scale-95 transition-all mt-4"
          >
            INITIALIZE CIRCLE
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateGroupModal;