import React from 'react';
import { Lock, Users, Plus, UserPlus } from 'lucide-react';

const GroupCard = ({ name, members, isPrivate, onInviteClick }) => {
  return (
    <div className="bg-[var(--card)] p-8 rounded-[3rem] shadow-2xl shadow-indigo-500/5 hover:translate-y-[-4px] transition-all border-2 border-transparent hover:border-indigo-500/10 flex flex-col h-full">
      <div className="flex justify-between items-start mb-6">
        <div className={`w-14 h-14 rounded-[1.5rem] flex items-center justify-center shadow-lg 
          ${isPrivate ? 'bg-slate-800 text-white' : 'bg-indigo-50 text-[var(--accent)]'}`}>
          {isPrivate ? <Lock size={22} /> : <Users size={22} />}
        </div>
        <div className="flex -space-x-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="w-8 h-8 rounded-full border-4 border-[var(--card)] bg-gray-300 dark:bg-slate-700" />
          ))}
          <div className="w-8 h-8 rounded-full border-4 border-[var(--card)] bg-[var(--accent)] text-[8px] flex items-center justify-center text-white font-bold">
            +{members}
          </div>
        </div>
      </div>
      
      <div className="flex-1">
        <h3 className="font-black text-xl tracking-tighter mb-1 uppercase italic leading-none">{name}</h3>
        <p className="text-[10px] font-bold opacity-30 uppercase tracking-[0.2em]">
          {isPrivate ? 'Invite Only' : 'Public Discovery'}
        </p>
      </div>
      
      <div className="mt-8 flex gap-3">
        <button className="flex-[2] py-4 bg-indigo-50/50 dark:bg-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[var(--accent)] hover:text-white transition-all">
          Enter
        </button>
        <button 
          onClick={onInviteClick}
          className="flex-1 py-4 bg-indigo-50/50 dark:bg-white/5 rounded-2xl text-[var(--accent)] flex items-center justify-center hover:bg-indigo-100 transition-all"
        >
          <UserPlus size={18} />
        </button>
      </div>
    </div>
  );
};

export default GroupCard;