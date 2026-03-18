import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, User, Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const [name, setName] = useState('');
  const [pass, setPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault(); // Prevents page refresh
    if (name === 'Miguel' && pass === '12345') {
      localStorage.setItem('isAuthenticated', 'true');
      window.location.href = "/"; // Force refresh to update Sidebar state in App.jsx
    } else {
      alert("Unauthorized access. Check your credentials.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-[var(--bg)] transition-colors duration-500">
      <div className="w-full max-w-md p-10 rounded-[3rem] bg-[var(--card)] shadow-2xl shadow-indigo-500/10">
        
        <div className="text-center mb-10">
          <div className="inline-block p-4 rounded-3xl bg-indigo-50 dark:bg-white/5 text-[var(--accent)] mb-4">
            <Lock size={32} strokeWidth={1.5} />
          </div>
          <h1 className="text-4xl font-black text-[var(--accent)] italic tracking-tighter">ROASTMOI</h1>
          <p className="text-xs font-bold opacity-40 uppercase tracking-[0.3em] mt-2">Access the Arena</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {/* Username Input Group */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest ml-4 opacity-50">Identity Name</label>
            <div className="relative group">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[var(--accent)] transition-colors" size={20} />
              <input 
                type="text" 
                placeholder="e.g. Miguel" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-indigo-50/50 dark:bg-black/20 pl-12 pr-4 py-4 rounded-2xl outline-none border-2 border-transparent focus:border-[var(--accent)]/30 transition-all font-semibold"
              />
            </div>
          </div>

          {/* Password Input Group */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest ml-4 opacity-50">Security Key</label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[var(--accent)] transition-colors" size={20} />
              <input 
                type={showPass ? "text" : "password"} 
                placeholder="•••••" 
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                required
                className="w-full bg-indigo-50/50 dark:bg-black/20 pl-12 pr-12 py-4 rounded-2xl outline-none border-2 border-transparent focus:border-[var(--accent)]/30 transition-all font-semibold"
              />
              <button 
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[var(--accent)]"
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between px-2">
            <label className="flex items-center gap-2 text-xs font-bold cursor-pointer opacity-70 hover:opacity-100">
              <input type="checkbox" className="accent-[var(--accent)]" /> Remember me
            </label>
            <button type="button" className="text-xs font-bold text-[var(--accent)] hover:underline">Forgot?</button>
          </div>

          <button 
            type="submit"
            className="w-full py-5 bg-[var(--accent)] text-white dark:text-black font-black rounded-3xl flex items-center justify-center gap-3 hover:brightness-110 active:scale-[0.98] transition-all shadow-xl shadow-indigo-500/20"
          >
            SIGN IN <ArrowRight size={20} />
          </button>
        </form>

        <p className="text-center mt-8 text-sm font-medium opacity-60">
          Not a victim yet? <Link to="/signup" className="text-[var(--accent)] font-bold hover:underline">Create Account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;