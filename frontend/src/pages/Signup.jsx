import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Mail, Lock, UserCircle, ArrowRight } from 'lucide-react';
import RulesModal from '../components/RulesModal'; // Import the modal

const Signup = () => {
  const navigate = useNavigate();
  const [isRulesOpen, setIsRulesOpen] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-[var(--bg)] transition-colors duration-500">
      <div className="w-full max-w-md p-10 rounded-[3rem] bg-[var(--card)] shadow-2xl shadow-indigo-500/10">
        
        <div className="text-center mb-10">
          <div className="inline-block p-4 rounded-3xl bg-indigo-50 dark:bg-white/5 text-[var(--accent)] mb-4">
            <UserPlus size={32} strokeWidth={1.5} />
          </div>
          <h1 className="text-4xl font-black text-[var(--accent)] italic tracking-tighter uppercase">Join Us</h1>
          <p className="text-xs font-bold opacity-40 uppercase tracking-[0.3em] mt-2">Enroll for the burn</p>
        </div>

        <form className="space-y-5">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest ml-4 opacity-50">Public Alias</label>
            <div className="relative group">
              <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[var(--accent)] transition-colors" size={20} />
              <input 
                type="text" 
                placeholder="Name" 
                required
                className="w-full bg-indigo-50/50 dark:bg-black/20 pl-12 py-4 rounded-2xl outline-none border-2 border-transparent focus:border-[var(--accent)]/30 transition-all font-semibold"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest ml-4 opacity-50">Recovery Email</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[var(--accent)] transition-colors" size={20} />
              <input 
                type="email" 
                placeholder="you@example.com" 
                required
                className="w-full bg-indigo-50/50 dark:bg-black/20 pl-12 py-4 rounded-2xl outline-none border-2 border-transparent focus:border-[var(--accent)]/30 transition-all font-semibold"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest ml-4 opacity-50">New Password</label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[var(--accent)] transition-colors" size={20} />
              <input 
                type="password" 
                placeholder="Make it strong" 
                required
                className="w-full bg-indigo-50/50 dark:bg-black/20 pl-12 py-4 rounded-2xl outline-none border-2 border-transparent focus:border-[var(--accent)]/30 transition-all font-semibold"
              />
            </div>
          </div>

          <div className="px-2 pt-2">
            <label className="flex items-start gap-3 text-[11px] font-medium leading-tight cursor-pointer opacity-70 hover:opacity-100 transition-opacity">
              <input type="checkbox" className="mt-0.5 accent-[var(--accent)]" required />
              <span>
                I agree to be roasted and follow the{' '}
                <button 
                  type="button"
                  onClick={() => setIsRulesOpen(true)}
                  className="text-blue-500 font-bold hover:underline underline-offset-2"
                >
                  rules
                </button>.
              </span>
            </label>
          </div>

          <button 
            type="button"
            onClick={() => navigate('/login')}
            className="w-full py-5 bg-[var(--accent)] text-white dark:text-black font-black rounded-3xl flex items-center justify-center gap-3 hover:brightness-110 active:scale-[0.98] transition-all shadow-xl shadow-indigo-500/20"
          >
            CREATE IDENTITY <ArrowRight size={20} />
          </button>
        </form>

        <p className="text-center mt-8 text-sm font-medium opacity-60">
          Already a member? <Link to="/login" className="text-[var(--accent)] font-bold hover:underline">Log In</Link>
        </p>
      </div>

      {/* Rules Popup */}
      <RulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} />
    </div>
  );
};

export default Signup;