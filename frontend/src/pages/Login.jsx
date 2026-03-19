import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import api from '../api/axiosConfig';

const Login = () => {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const validateEmail = (email) => {
    return String(email)
      .toLowerCase()
      .match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Custom validation to prevent ugly browser bubbles
    if (!validateEmail(email)) {
      setError("Invalid email address.");
      setIsLoading(false);
      return;
    }

    try {
      await api.post('/auth/login', { email, password: pass });
      localStorage.setItem('isAuthenticated', 'true');
      window.location.href = "/"; 
    } catch (err) {
      // Keeping it vague for security
      setError(err.response?.data?.message || "Invalid credentials. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-[var(--bg)] transition-colors duration-500">
      <div className="w-full max-w-md p-10 rounded-[3rem] bg-[var(--card)] shadow-2xl border border-white/5">
        <div className="text-center mb-10">
          <div className="inline-block p-4 rounded-3xl bg-indigo-50 dark:bg-white/5 text-[var(--accent)] mb-4">
            <Lock size={32} strokeWidth={1.5} />
          </div>
          <h1 className="text-4xl font-black text-[var(--accent)] italic tracking-tighter">ROASTMOI</h1>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-xs font-bold text-center animate-in fade-in zoom-in duration-300">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} noValidate className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest ml-4 opacity-50">Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              placeholder="name@domain.com"
              className="w-full bg-black/20 px-6 py-4 rounded-2xl outline-none border-2 border-transparent focus:border-[var(--accent)]/30 font-semibold transition-all" 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest ml-4 opacity-50">Key</label>
            <div className="relative">
              <input 
                type={showPass ? "text" : "password"} 
                value={pass} 
                onChange={(e) => setPass(e.target.value)} 
                required 
                className="w-full bg-black/20 px-6 py-4 rounded-2xl outline-none border-2 border-transparent focus:border-[var(--accent)]/30 font-semibold transition-all" 
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[var(--accent)] transition-colors">
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={isLoading} className="w-full py-5 bg-[var(--accent)] text-white dark:text-black font-black rounded-3xl flex items-center justify-center gap-3 hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all">
            {isLoading ? <Loader2 className="animate-spin" /> : <>ENTER ARENA <ArrowRight size={20} /></>}
          </button>
        </form>
        <p className="text-center mt-8 text-sm opacity-60">New here? <Link to="/signup" className="text-[var(--accent)] font-bold hover:underline">Create Identity</Link></p>
      </div>
    </div>
  );
};

export default Login;