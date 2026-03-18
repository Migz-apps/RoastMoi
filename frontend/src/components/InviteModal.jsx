import React, { useState } from 'react';
import { X, Mail, Send, Check } from 'lucide-react';

const InviteModal = ({ isOpen, onClose, groupName }) => {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  if (!isOpen) return null;

  const handleSend = () => {
    if (!email) return;
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setEmail("");
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-md p-6 animate-in fade-in duration-300">
      <div className="bg-[var(--card)] w-full max-w-sm p-10 rounded-[3rem] shadow-2xl relative">
        <button onClick={onClose} className="absolute top-8 right-8 opacity-20 hover:opacity-100 transition-all">
          <X size={24} />
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-50 dark:bg-white/5 rounded-3xl flex items-center justify-center text-[var(--accent)] mx-auto mb-4">
            <Mail size={28} />
          </div>
          <h2 className="text-2xl font-black tracking-tighter italic">INVITE FRIENDS</h2>
          <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mt-1">To {groupName}</p>
        </div>

        <div className="space-y-4">
          <div className="relative">
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Friend's email address..." 
              className="w-full bg-indigo-50/50 dark:bg-white/5 border-none rounded-2xl py-5 px-6 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          
          <button 
            onClick={handleSend}
            disabled={sent}
            className={`w-full py-5 rounded-2xl font-black text-sm tracking-widest flex items-center justify-center gap-3 transition-all
              ${sent ? 'bg-green-500 text-white' : 'bg-[var(--accent)] text-white dark:text-black hover:brightness-110 shadow-lg shadow-indigo-500/20'}`}
          >
            {sent ? <Check size={20} /> : <Send size={20} />}
            {sent ? "INVITE SENT" : "SEND INVITATION"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InviteModal;