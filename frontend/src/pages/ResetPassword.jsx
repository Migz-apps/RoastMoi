import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Eye, EyeOff, ArrowRight, Loader2, ShieldCheck } from 'lucide-react';
import api from '../api/axiosConfig';

const validatePassword = (p) =>
  /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{6,}$/.test(p);

const ResetPassword = () => {
  const navigate = useNavigate();

  const [token, setToken]       = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConf, setShowConf] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState(false);

  // Extract token from URL query string
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get('token');
    if (!t) {
      setError('Invalid or missing reset link.');
    } else {
      setToken(t);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validatePassword(password)) {
      setError('Password needs: 6+ chars, at least 1 letter, 1 number & 1 symbol.');
      return;
    }
    if (password !== confirm) {
      setError('Keys do not match.');
      return;
    }

    setIsLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      setSuccess(true);
      // Redirect to login after 2.5s
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reset key. Try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6
                    bg-[var(--bg)] transition-colors duration-500">
      <div className="w-full max-w-md p-10 rounded-[3rem] bg-[var(--card)]
                      shadow-2xl shadow-indigo-500/10 border border-white/5">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-block p-4 rounded-3xl bg-indigo-50
                          dark:bg-white/5 text-[var(--accent)] mb-4">
            <Lock size={32} strokeWidth={1.5} />
          </div>
          <h1 className="text-4xl font-black text-[var(--accent)] italic tracking-tighter">
            NEW KEY
          </h1>
          <p className="text-[10px] font-bold opacity-40 uppercase tracking-[0.3em] mt-2">
            Set your new security key
          </p>
        </div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              key="err"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-6 p-3 bg-red-500/10 border border-red-500/20
                         rounded-2xl text-red-500 text-[10px] font-black
                         uppercase tracking-widest text-center"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success state */}
        {success ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-8"
          >
            <div className="w-16 h-16 rounded-full bg-[var(--accent)]/10 flex
                            items-center justify-center mx-auto mb-4">
              <ShieldCheck size={32} className="text-[var(--accent)]" />
            </div>
            <p className="font-bold opacity-70">Key updated. Redirecting to login…</p>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">

            {/* New Password */}
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest
                                ml-4 opacity-50 block">
                New Security Key
              </label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400
                                 group-focus-within:text-[var(--accent)] transition-colors"
                      size={18} />
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="6+ chars, letter, number & symbol"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-indigo-50/50 dark:bg-black/20 pl-11 pr-12 py-4
                             rounded-2xl outline-none border-2 border-transparent
                             focus:border-[var(--accent)]/30 transition-all font-semibold"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400
                             hover:text-[var(--accent)] transition-colors"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest
                                ml-4 opacity-50 block">
                Confirm Key
              </label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400
                                 group-focus-within:text-[var(--accent)] transition-colors"
                      size={18} />
                <input
                  type={showConf ? 'text' : 'password'}
                  placeholder="Repeat your key"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  className="w-full bg-indigo-50/50 dark:bg-black/20 pl-11 pr-12 py-4
                             rounded-2xl outline-none border-2 border-transparent
                             focus:border-[var(--accent)]/30 transition-all font-semibold"
                />
                <button
                  type="button"
                  onClick={() => setShowConf(!showConf)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400
                             hover:text-[var(--accent)] transition-colors"
                >
                  {showConf ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !token}
              className="w-full py-5 bg-[var(--accent)] text-white dark:text-black
                         font-black rounded-3xl flex items-center justify-center gap-3
                         hover:brightness-110 active:scale-[0.98] transition-all
                         shadow-xl shadow-indigo-500/20 disabled:opacity-50"
            >
              {isLoading
                ? <Loader2 className="animate-spin" size={22} />
                : <> SET NEW KEY <ArrowRight size={20} /> </>}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;