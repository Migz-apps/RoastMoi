import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, Fingerprint, Loader2,
  Mail, User, Eye, EyeOff, Lock, X,
} from 'lucide-react';
import { useWebAuthn } from '../hooks/useWebAuthn';
import api from '../api/axiosConfig';

// ─── Icons ────────────────────────────────────────────────────────────────────
const GoogleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

const AppleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
  </svg>
);

const SocialButton = ({ icon, label, onClick }) => (
  <button type="button" onClick={onClick}
    className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl
               bg-indigo-50/50 dark:bg-white/5 border border-white/8
               hover:border-[var(--accent)]/30 hover:bg-[var(--accent)]/5
               transition-all duration-300 group">
    <span className="group-hover:scale-110 transition-transform">{icon}</span>
    <span className="text-[10px] font-black uppercase tracking-widest opacity-70
                     group-hover:opacity-100 transition-opacity">{label}</span>
  </button>
);

// ─── Forgot Password Modal ────────────────────────────────────────────────────
const ForgotPasswordModal = ({ isOpen, onClose }) => {
  const [email, setEmail]   = useState('');
  const [status, setStatus] = useState('idle');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    try {
      await api.post('/auth/forgot-password', { email: email.trim().toLowerCase() });
    } catch { /* intentionally silent — same safe response either way */ }
    setStatus('sent');
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center
                    p-6 bg-black/70 backdrop-blur-md">
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="w-full max-w-sm bg-[var(--card)] border border-white/5
                             rounded-[2.5rem] p-8 relative shadow-2xl">
        <button onClick={() => { onClose(); setStatus('idle'); setEmail(''); }}
                className="absolute top-6 right-6 opacity-30 hover:opacity-100 transition-opacity">
          <X size={20} />
        </button>
        <div className="text-center mb-8">
          <h2 className="text-2xl font-black italic text-[var(--accent)] uppercase tracking-tighter">
            Reset Key
          </h2>
          <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mt-2">
            Enter your recovery email
          </p>
        </div>
        {status === 'sent' ? (
          <div className="text-center py-6">
            <div className="w-14 h-14 rounded-full bg-[var(--accent)]/10 flex items-center
                            justify-center mx-auto mb-4">
              <Mail size={24} className="text-[var(--accent)]" />
            </div>
            <p className="text-sm font-bold opacity-70 leading-relaxed">
              If that identity exists, a reset link is on its way.
            </p>
            <button onClick={() => { onClose(); setStatus('idle'); setEmail(''); }}
                    className="mt-6 text-[10px] font-black uppercase tracking-widest
                               text-[var(--accent)] hover:underline">
              Back to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400
                               group-focus-within:text-[var(--accent)] transition-colors" size={18} />
              <input type="email" placeholder="Recovery email" value={email}
                     onChange={(e) => setEmail(e.target.value)} required
                     className="w-full bg-indigo-50/50 dark:bg-black/20 pl-11 pr-4 py-4
                                rounded-2xl outline-none border-2 border-transparent
                                focus:border-[var(--accent)]/30 transition-all font-semibold" />
            </div>
            <button type="submit" disabled={status === 'loading'}
                    className="w-full py-4 bg-[var(--accent)] text-white dark:text-black
                               font-black rounded-2xl flex items-center justify-center gap-2
                               hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50">
              {status === 'loading'
                ? <Loader2 className="animate-spin" size={20} />
                : <> SEND RESET LINK <ArrowRight size={18} /> </>}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};

// ─── Main Login ───────────────────────────────────────────────────────────────
const Login = () => {
  const [loginType, setLoginType]   = useState('username');
  const [authMethod, setAuthMethod] = useState('password');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword]     = useState('');
  const [showPass, setShowPass]     = useState(false);
  const [isLoading, setIsLoading]   = useState(false);
  const [error, setError]           = useState('');
  const [isForgotOpen, setIsForgotOpen] = useState(false);

  const { loginWithFingerprint, isSupported } = useWebAuthn();

  const validateEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).toLowerCase());

  // ── Password login ──────────────────────────────────────────────────────────
  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim()) {
      setError(loginType === 'username' ? 'Alias is required.' : 'Email is required.');
      return;
    }
    if (loginType === 'email' && !validateEmail(identifier)) {
      setError('Invalid email address.');
      return;
    }
    if (!password) {
      setError('Security key is required.');
      return;
    }

    setIsLoading(true);
    try {
      await api.post('/auth/login', { identifier: identifier.trim(), password });
      localStorage.setItem('isAuthenticated', 'true');
      window.location.href = '/';
    } catch (err) {
      const msg = err.response?.data?.message || '';
      setError(msg.toLowerCase().includes('locked')
        ? 'Identity locked. Try again later.'
        : 'Invalid credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  // ── Fingerprint login ───────────────────────────────────────────────────────
  const handleFingerprintLogin = async () => {
    setError('');

    if (!identifier.trim()) {
      setError('Enter your alias or email first.');
      return;
    }
    if (!isSupported) {
      setError('Fingerprint not supported on this device.');
      return;
    }

    setIsLoading(true);
    try {
      // loginWithFingerprint now handles the full round-trip
      // (get options → sensor → verify) and returns user data on success
      await loginWithFingerprint(identifier.trim());
      localStorage.setItem('isAuthenticated', 'true');
      window.location.href = '/';
    } catch (err) {
      const msg = err.message || '';
      setError(msg.toLowerCase().includes('locked')
        ? 'Identity locked. Try again later.'
        : 'Fingerprint not recognised.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="min-h-screen flex items-center justify-center px-6
                      bg-[var(--bg)] transition-colors duration-500">
        <div className="w-full max-w-md p-10 rounded-[3rem] bg-[var(--card)]
                        shadow-2xl shadow-indigo-500/10 border border-white/5">

          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-block p-4 rounded-3xl bg-indigo-50 dark:bg-white/5
                            text-[var(--accent)] mb-4">
              <Lock size={32} strokeWidth={1.5} />
            </div>
            <h1 className="text-4xl font-black text-[var(--accent)] italic tracking-tighter">
              ROASTMOI
            </h1>
            <p className="text-[10px] font-bold opacity-40 uppercase tracking-[0.3em] mt-2">
              Access the Arena
            </p>
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div key="err" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          className="mb-6 p-3 bg-red-500/10 border border-red-500/20
                                     rounded-2xl text-red-500 text-[10px] font-black
                                     uppercase tracking-widest text-center">
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={authMethod === 'password' ? handlePasswordLogin : (e) => e.preventDefault()}
                noValidate className="space-y-5">

            {/* Toggle label + switch */}
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-black uppercase tracking-widest opacity-50">
                {loginType === 'username' ? 'Public Alias' : 'Email Address'}
              </label>
              <button type="button"
                      onClick={() => { setLoginType(t => t === 'username' ? 'email' : 'username'); setIdentifier(''); setError(''); }}
                      className="flex items-center gap-1.5 text-[9px] font-black
                                 text-[var(--accent)] bg-[var(--accent)]/10 px-3 py-1.5
                                 rounded-full hover:bg-[var(--accent)]/20 transition-all">
                {loginType === 'username' ? <><Mail size={11} /> USE EMAIL</> : <><User size={11} /> USE ALIAS</>}
              </button>
            </div>

            {/* Identifier field — fixed height prevents layout shift */}
            <div style={{ height: '58px', position: 'relative' }}>
              <AnimatePresence mode="wait">
                <motion.div key={loginType}
                            initial={{ x: loginType === 'username' ? 50 : -50, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: loginType === 'username' ? -50 : 50, opacity: 0 }}
                            transition={{ duration: 0.2, ease: 'easeOut' }}
                            style={{ position: 'absolute', inset: 0 }}>
                  <div className="relative group h-full">
                    {loginType === 'username'
                      ? <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[var(--accent)] transition-colors" size={18} />
                      : <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[var(--accent)] transition-colors" size={18} />}
                    <input
                      type={loginType === 'email' ? 'email' : 'text'}
                      placeholder={loginType === 'username' ? 'e.g. Miguel_Dev' : 'name@domain.com'}
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      className="w-full h-full bg-indigo-50/50 dark:bg-black/20 pl-11 pr-4
                                 rounded-2xl outline-none border-2 border-transparent
                                 focus:border-[var(--accent)]/30 transition-all font-semibold" />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Auth method toggle */}
            <div className="flex gap-2 p-1 bg-black/10 dark:bg-black/20 rounded-2xl">
              {['password', 'fingerprint'].map((m) => (
                <button key={m} type="button"
                        onClick={() => { setAuthMethod(m); setError(''); }}
                        className={`flex-1 py-2.5 rounded-xl text-[10px] font-black
                                    uppercase tracking-widest transition-all duration-300
                                    ${authMethod === m
                                      ? 'bg-[var(--accent)] text-white shadow-lg shadow-[var(--accent)]/20'
                                      : 'opacity-40 hover:opacity-60'}`}>
                  {m === 'password' ? 'Key' : 'Fingerprint'}
                </button>
              ))}
            </div>

            {/* Password section */}
            <AnimatePresence mode="wait">
              {authMethod === 'password' ? (
                <motion.div key="pwd" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
                  <label className="text-[10px] font-black uppercase tracking-widest ml-4 opacity-50 block mb-1">
                    Security Key
                  </label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[var(--accent)] transition-colors" size={18} />
                    <input type={showPass ? 'text' : 'password'} placeholder="••••••••"
                           value={password} onChange={(e) => setPassword(e.target.value)}
                           className="w-full bg-indigo-50/50 dark:bg-black/20 pl-11 pr-12 py-4
                                      rounded-2xl outline-none border-2 border-transparent
                                      focus:border-[var(--accent)]/30 transition-all font-semibold" />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[var(--accent)] transition-colors">
                      {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <div className="text-right mt-2">
                    <button type="button" onClick={() => setIsForgotOpen(true)}
                            className="text-[10px] font-black text-[var(--accent)]
                                       opacity-60 hover:opacity-100 transition-opacity uppercase tracking-widest">
                      Forgot key?
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="fp" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
                  {/* Fingerprint tap button */}
                  <button type="button" onClick={handleFingerprintLogin} disabled={isLoading}
                          className="w-full py-8 border-2 border-dashed border-[var(--accent)]/20
                                     rounded-3xl flex flex-col items-center gap-3
                                     bg-[var(--accent)]/5 hover:bg-[var(--accent)]/10
                                     hover:border-[var(--accent)]/40 transition-all duration-300
                                     disabled:opacity-50 disabled:cursor-wait cursor-pointer">
                    {isLoading
                      ? <Loader2 size={36} className="text-[var(--accent)] animate-spin" />
                      : <Fingerprint size={36} className="text-[var(--accent)] animate-pulse" />}
                    <p className="text-[9px] font-black uppercase tracking-widest
                                  opacity-50 px-8 text-center leading-relaxed">
                      {isLoading ? 'Scanning fingerprint…' : 'Tap to scan · fingerprint only'}
                    </p>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit — only shown for password mode */}
            {authMethod === 'password' && (
              <button type="submit" disabled={isLoading}
                      className="w-full py-5 bg-[var(--accent)] text-white dark:text-black
                                 font-black rounded-3xl flex items-center justify-center gap-3
                                 hover:brightness-110 active:scale-[0.98] transition-all
                                 shadow-xl shadow-indigo-500/20 disabled:opacity-50">
                {isLoading
                  ? <Loader2 className="animate-spin" size={22} />
                  : <> ENTER ARENA <ArrowRight size={20} /> </>}
              </button>
            )}
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-8">
            <div className="flex-1 h-px bg-white/8" />
            <span className="text-[9px] font-black uppercase tracking-[0.3em] opacity-30">
              or continue with
            </span>
            <div className="flex-1 h-px bg-white/8" />
          </div>

          {/* Social */}
          <div className="flex gap-3 mb-8">
            <SocialButton icon={<GoogleIcon />} label="Google"
                          onClick={() => { window.location.href = 'http://localhost:5000/api/auth/google'; }} />
            <SocialButton icon={<AppleIcon />} label="Apple"
                          onClick={() => setError('Apple sign-in coming soon.')} />
          </div>

          {/* Footer */}
          <p className="text-center text-sm font-medium opacity-60">
            New here?{' '}
            <Link to="/signup" className="text-[var(--accent)] font-bold hover:underline underline-offset-2">
              Join the Arena
            </Link>
          </p>
        </div>
      </div>

      <AnimatePresence>
        {isForgotOpen && (
          <ForgotPasswordModal isOpen={isForgotOpen} onClose={() => setIsForgotOpen(false)} />
        )}
      </AnimatePresence>
    </>
  );
};

export default Login;