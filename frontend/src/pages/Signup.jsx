import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, ArrowRight, Loader2, Eye, EyeOff } from 'lucide-react';
import RulesModal from '../components/RulesModal';
import api from '../api/axiosConfig';

const Signup = () => {
  const navigate = useNavigate();
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [agreedToRules, setAgreedToRules] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const validateEmail = (email) => {
    return String(email).toLowerCase().match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  };

  const validatePassword = (pass) => {
    const regex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{6,}$/;
    return regex.test(pass);
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (!agreedToRules) {
      setError("Accept the rules to proceed.");
      setIsLoading(false);
      return;
    }

    if (formData.username.length < 3) {
      setError("Alias too short (min 3).");
      setIsLoading(false);
      return;
    }

    if (!validateEmail(formData.email)) {
      setError("Invalid email address.");
      setIsLoading(false);
      return;
    }

    if (!validatePassword(formData.password)) {
      setError("Key needs: 6+ chars, a letter, a number, and a symbol.");
      setIsLoading(false);
      return;
    }
    
    try {
      await api.post('/auth/signup', { ...formData, acceptedRules: agreedToRules });
      localStorage.setItem('isAuthenticated', 'true');
      window.location.href = "/"; // Instant redirection to home
    } catch (err) {
      setError(err.response?.data?.message || "Enrollment failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-[var(--bg)] transition-colors duration-500">
      <div className="w-full max-w-md p-10 rounded-[3rem] bg-[var(--card)] shadow-2xl border border-white/5">
        
        <div className="text-center mb-10">
          <div className="inline-block p-4 rounded-3xl bg-indigo-50 dark:bg-white/5 text-[var(--accent)] mb-4">
            <UserPlus size={32} strokeWidth={1.5} />
          </div>
          <h1 className="text-4xl font-black text-[var(--accent)] italic tracking-tighter uppercase">Join Us</h1>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold rounded-xl text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSignup} noValidate className="space-y-5">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest ml-4 opacity-50">Public Alias</label>
            <input 
              type="text" 
              placeholder="Name" 
              required
              onChange={(e) => setFormData({...formData, username: e.target.value})}
              className="w-full bg-black/20 px-6 py-4 rounded-2xl outline-none border-2 border-transparent focus:border-[var(--accent)]/30 font-semibold"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest ml-4 opacity-50">Recovery Email</label>
            <input 
              type="email" 
              placeholder="you@example.com" 
              required
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full bg-black/20 px-6 py-4 rounded-2xl outline-none border-2 border-transparent focus:border-[var(--accent)]/30 font-semibold"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest ml-4 opacity-50">New Password</label>
            <div className="relative">
              <input 
                type={showPass ? "text" : "password"} 
                placeholder="••••••••" 
                required
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full bg-black/20 px-6 py-4 rounded-2xl outline-none border-2 border-transparent focus:border-[var(--accent)]/30 font-semibold"
              />
              <button 
                type="button" 
                onClick={() => setShowPass(!showPass)} 
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[var(--accent)] transition-colors"
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="px-2 pt-2">
            <label className="flex items-start gap-3 text-[11px] font-medium leading-tight cursor-pointer opacity-70 hover:opacity-100 transition-opacity">
              <input 
                type="checkbox" 
                className="mt-0.5 accent-[var(--accent)]" 
                checked={agreedToRules}
                onChange={(e) => setAgreedToRules(e.target.checked)}
              />
              <span>
                I agree to the <button type="button" onClick={() => setIsRulesOpen(true)} className="text-blue-500 font-bold hover:underline">rules</button>.
              </span>
            </label>
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full py-5 bg-[var(--accent)] text-white dark:text-black font-black rounded-3xl flex items-center justify-center gap-3 hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="animate-spin" /> : <>CREATE IDENTITY <ArrowRight size={20} /></>}
          </button>
        </form>

        <p className="text-center mt-8 text-sm font-medium opacity-60">
          Already a member? <Link to="/login" className="text-[var(--accent)] font-bold hover:underline">Log In</Link>
        </p>
      </div>
      <RulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} />
    </div>
  );
};

export default Signup;