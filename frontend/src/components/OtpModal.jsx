import React, { useState } from 'react';
import { Loader2, X } from 'lucide-react';

const OtpModal = ({ isOpen, onClose, onVerify, email, isLoading }) => {
  const [code, setCode] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-sm bg-white/5 border border-white/10 rounded-[2.5rem] p-8 relative overflow-hidden">
        <button onClick={onClose} className="absolute top-6 right-6 text-white/40 hover:text-white">
          <X size={20} />
        </button>
        
        <div className="text-center mb-8">
          <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter">Verify Inbox</h2>
          <p className="text-xs opacity-40 mt-2">Code sent to <span className="text-[var(--accent)]">{email}</span></p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20
                          text-red-500 text-[10px] font-black uppercase
                          rounded-xl text-center">
            {error}
          </div>
        )}

        <input 
          type="text" 
          maxLength="6"
          placeholder="000000"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full bg-white/5 border-b-2 border-[var(--accent)] text-center text-4xl font-black tracking-[0.5em] py-4 text-white outline-none mb-8 placeholder:opacity-10"
        />

        <button 
          onClick={() => onVerify(code)}
          disabled={isLoading || code.length < 6}
          className="w-full py-4 bg-[var(--accent)] text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:brightness-110 disabled:opacity-50 transition-all"
        >
          {isLoading ? <Loader2 className="animate-spin" /> : "ENTER ARENA"}
        </button>
      </div>
    </div>
  );
};

export default OtpModal;