import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserPlus,
  ArrowRight,
  Loader2,
  Eye,
  EyeOff,
  Fingerprint,
  Mail,
} from 'lucide-react';
import RulesModal from '../components/RulesModal';
import OtpModal   from '../components/OtpModal';
import { useWebAuthn } from '../hooks/useWebAuthn';
import api from '../api/axiosConfig';

// ─── Google Icon ──────────────────────────────────────────────────────────────
const GoogleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

// ─── Apple Icon ───────────────────────────────────────────────────────────────
const AppleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
  </svg>
);

// ─── Social Button ────────────────────────────────────────────────────────────
const SocialButton = ({ icon, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl
               bg-indigo-50/50 dark:bg-white/5 border border-white/8
               hover:border-[var(--accent)]/30 hover:bg-[var(--accent)]/5
               transition-all duration-300 group"
  >
    <span className="group-hover:scale-110 transition-transform duration-200">{icon}</span>
    <span className="text-[10px] font-black uppercase tracking-widest opacity-70
                     group-hover:opacity-100 transition-opacity">{label}</span>
  </button>
);

// ─── Validation ───────────────────────────────────────────────────────────────
const validateEmail    = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e).toLowerCase());
const validatePassword = (p) =>
  /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{6,}$/.test(p);

const ALLOWED_DOMAINS = ['gmail.com', 'protonmail.com', 'tuta.com', 'hey.com'];

// ─── Main Component ───────────────────────────────────────────────────────────
const Signup = () => {
  const [step, setStep]             = useState('form'); // 'form' | 'otp'
  const [authMethod, setAuthMethod] = useState('password');
  const [formData, setFormData]     = useState({ username: '', email: '', password: '' });
  const [agreedToRules, setAgreedToRules] = useState(false);
  const [isRulesOpen, setIsRulesOpen]     = useState(false);
  const [showPass, setShowPass]     = useState(false);
  const [isLoading, setIsLoading]   = useState(false);
  const [fpLoading, setFpLoading]   = useState(false); // fingerprint scan state
  const [error, setError]           = useState('');

  const { registerFingerprint, isSupported } = useWebAuthn();

  const set = (key) => (e) => setFormData((p) => ({ ...p, [key]: e.target.value }));

  const handleSocialSignup = (provider) => {
    window.location.href = `http://localhost:5000/api/auth/${provider}`;
  };

  // ── Step 1: local validation → request OTP ────────────────────────────────
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.username.trim() || formData.username.trim().length < 3) {
      setError('Alias too short — 3 chars minimum.');
      return;
    }
    if (formData.username.trim().length > 25) {
      setError('Alias too long — 25 chars maximum.');
      return;
    }
    if (!validateEmail(formData.email)) {
      setError('Invalid email address.');
      return;
    }
    const domain = formData.email.split('@')[1];
    if (!ALLOWED_DOMAINS.includes(domain)) {
      setError('Arena accepts Gmail, Proton, Tuta or Hey only.');
      return;
    }
    if (authMethod === 'password') {
      if (!formData.password) {
        setError('Password is required.');
        return;
      }
      if (!validatePassword(formData.password)) {
        setError('Password needs: 6+ chars, at least 1 letter, 1 number & 1 symbol.');
        return;
      }
    }
    if (!agreedToRules) {
      setError('Accept the Rules of Engagement to proceed.');
      return;
    }

    setIsLoading(true);
    try {
      await api.post('/auth/signup/request-otp', { email: formData.email });
      setStep('otp');
    } catch (err) {
      setError(err.response?.data?.message || 'Enrollment failed. Try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // ── Step 2: OTP verified → register fingerprint if needed → done ──────────
  const handleVerifyOtp = async (otpCode) => {
    setError('');
    setIsLoading(true);
    try {
      // If fingerprint method, register the biometric now
      let credential = null;
      if (authMethod === 'fingerprint') {
        if (!isSupported) {
          setError('Fingerprint not supported on this device.');
          setIsLoading(false);
          return;
        }
        setFpLoading(true);
        try {
          credential = await registerFingerprint(formData.username);
        } catch {
          setError('Fingerprint not recognised. Try scanning again.');
          setFpLoading(false);
          setIsLoading(false);
          return;
        } finally {
          setFpLoading(false);
        }
        if (!credential) {
          setError('Fingerprint not recognised. Try scanning again.');
          setIsLoading(false);
          return;
        }
      }

      await api.post('/auth/signup/verify', {
        ...formData,
        otp: otpCode,
        authMethod,
        credential: credential
          ? btoa(String.fromCharCode(...new Uint8Array(credential)))
          : null,
        acceptedRules: agreedToRules,
      });

      localStorage.setItem('isAuthenticated', 'true');
      window.location.href = '/';
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed. Check your code.');
    } finally {
      setIsLoading(false);
    }
  };

  // ── Manual fingerprint scan trigger (during form stage for preview) ────────
  const handleFpScan = async () => {
    if (!isSupported) {
      setError('Fingerprint not supported on this device.');
      return;
    }
    if (!formData.username.trim()) {
      setError('Enter your alias first so we can link the fingerprint.');
      return;
    }
    setError('');
    setFpLoading(true);
    try {
      const cred = await registerFingerprint(formData.username);
      if (!cred) throw new Error('no cred');
      // Store temporarily in state — will be submitted during OTP verify
      setFormData((p) => ({ ...p, _fpCred: cred }));
    } catch {
      setError('Fingerprint not recognised. Try scanning again.');
    } finally {
      setFpLoading(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center px-6
                    bg-[var(--bg)] transition-colors duration-500">
      <div className="w-full max-w-md p-10 rounded-[3rem] bg-[var(--card)]
                      shadow-2xl shadow-indigo-500/10 border border-white/5">

        {/* ── Header ──────────────────────────────────────────────────── */}
        <div className="text-center mb-10">
          <div className="inline-block p-4 rounded-3xl bg-indigo-50
                          dark:bg-white/5 text-[var(--accent)] mb-4">
            <UserPlus size={32} strokeWidth={1.5} />
          </div>
          <h1 className="text-4xl font-black text-[var(--accent)] italic
                         tracking-tighter uppercase">Join Us</h1>
          <p className="text-[10px] font-bold opacity-40 uppercase tracking-[0.3em] mt-2">
            Enroll for the burn
          </p>
        </div>

        {/* ── Error ───────────────────────────────────────────────────── */}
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

        {/* ── Social ──────────────────────────────────────────────────── */}
        <div className="flex gap-3 mb-6">
          <SocialButton icon={<GoogleIcon />} label="Google" onClick={() => handleSocialSignup('google')} />
          <SocialButton icon={<AppleIcon />}  label="Apple"  onClick={() => handleSocialSignup('apple')} />
        </div>

        {/* ── Divider ─────────────────────────────────────────────────── */}
        <div className="flex items-center gap-4 mb-8">
          <div className="flex-1 h-px bg-white/8" />
          <span className="text-[9px] font-black uppercase tracking-[0.3em] opacity-30">
            or fill in your details
          </span>
          <div className="flex-1 h-px bg-white/8" />
        </div>

        {/* ── Form ────────────────────────────────────────────────────── */}
        <form onSubmit={handleRequestOtp} noValidate className="space-y-5">

          {/* Username — max 25 chars */}
          <div className="space-y-1">
            <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-black uppercase tracking-widest opacity-50">
                Public Alias
              </label>
              <span className="text-[9px] opacity-30 font-bold">
                {formData.username.length}/25
              </span>
            </div>
            <input
              type="text"
              placeholder="Choose your name"
              maxLength={25}
              required
              value={formData.username}
              onChange={set('username')}
              className="w-full bg-indigo-50/50 dark:bg-black/20 px-6 py-4
                         rounded-2xl outline-none border-2 border-transparent
                         focus:border-[var(--accent)]/30 transition-all font-semibold"
            />
          </div>

          {/* Email */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest
                              ml-4 opacity-50 block">
              Recovery Email
            </label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400
                               group-focus-within:text-[var(--accent)] transition-colors"
                    size={18} />
              <input
                type="email"
                placeholder="Gmail · Proton · Tuta · Hey"
                required
                value={formData.email}
                onChange={set('email')}
                className="w-full bg-indigo-50/50 dark:bg-black/20 pl-11 pr-4 py-4
                           rounded-2xl outline-none border-2 border-transparent
                           focus:border-[var(--accent)]/30 transition-all font-semibold"
              />
            </div>
          </div>

          {/* Auth Method Toggle */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest
                              ml-4 opacity-50 block">
              Security Method
            </label>
            <div className="flex gap-2 p-1 bg-black/10 dark:bg-black/20 rounded-2xl">
              {['password', 'fingerprint'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => { setAuthMethod(m); setError(''); }}
                  className={`flex-1 py-2.5 rounded-xl text-[10px] font-black
                              uppercase tracking-widest transition-all duration-300
                              ${authMethod === m
                                ? 'bg-[var(--accent)] text-white shadow-lg shadow-[var(--accent)]/20'
                                : 'opacity-40 hover:opacity-60'}`}
                >
                  {m === 'password' ? 'Key' : 'Fingerprint'}
                </button>
              ))}
            </div>
          </div>

          {/* Password OR Fingerprint */}
          <AnimatePresence mode="wait">
            {authMethod === 'password' ? (
              <motion.div
                key="pass"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="space-y-1"
              >
                <label className="text-[10px] font-black uppercase tracking-widest
                                  ml-4 opacity-50 block">
                  New Password
                </label>
                <div className="relative group">
                  <input
                    type={showPass ? 'text' : 'password'}
                    placeholder="6+ chars, letter, number & symbol"
                    required
                    value={formData.password}
                    onChange={set('password')}
                    className="w-full bg-indigo-50/50 dark:bg-black/20 px-6 pr-12 py-4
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
              </motion.div>
            ) : (
              <motion.div
                key="fp"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                <button
                  type="button"
                  onClick={handleFpScan}
                  disabled={fpLoading}
                  className={`w-full py-7 border-2 border-dashed rounded-3xl
                              flex flex-col items-center gap-3 transition-all duration-300
                              ${formData._fpCred
                                ? 'border-green-500/40 bg-green-500/5'
                                : 'border-[var(--accent)]/20 bg-[var(--accent)]/5 hover:bg-[var(--accent)]/10 hover:border-[var(--accent)]/40'}
                              disabled:opacity-50 disabled:cursor-wait cursor-pointer`}
                >
                  {fpLoading ? (
                    <Loader2 size={36} className="text-[var(--accent)] animate-spin" />
                  ) : formData._fpCred ? (
                    <Fingerprint size={36} className="text-green-500" />
                  ) : (
                    <Fingerprint size={36} className="text-[var(--accent)] animate-pulse" />
                  )}
                  <p className="text-[9px] font-black uppercase tracking-widest
                                opacity-60 px-8 text-center leading-relaxed">
                    {fpLoading
                      ? 'Scanning fingerprint…'
                      : formData._fpCred
                        ? 'Fingerprint registered ✓ — tap to re-scan'
                        : 'Tap to register fingerprint. Fingerprint only.'}
                  </p>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Rules */}
          <div className="px-2 pt-1">
            <label className="flex items-start gap-3 text-[11px] font-medium
                              leading-tight cursor-pointer opacity-70
                              hover:opacity-100 transition-opacity">
              <input
                type="checkbox"
                className="mt-0.5 accent-[var(--accent)]"
                checked={agreedToRules}
                onChange={(e) => setAgreedToRules(e.target.checked)}
              />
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

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-5 bg-[var(--accent)] text-white dark:text-black
                       font-black rounded-3xl flex items-center justify-center gap-3
                       hover:brightness-110 active:scale-[0.98] transition-all
                       shadow-xl shadow-indigo-500/20 disabled:opacity-50
                       disabled:cursor-not-allowed"
          >
            {isLoading
              ? <Loader2 className="animate-spin" size={22} />
              : <> GET VERIFIED <ArrowRight size={20} /> </>}
          </button>
        </form>

        {/* ── Footer ──────────────────────────────────────────────────── */}
        <p className="text-center mt-8 text-sm font-medium opacity-60">
          Already a member?{' '}
          <Link
            to="/login"
            className="text-[var(--accent)] font-bold hover:underline underline-offset-2"
          >
            Log In
          </Link>
        </p>
      </div>

      {/* ── Modals ──────────────────────────────────────────────────────── */}
      <RulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} />
      <OtpModal
        isOpen={step === 'otp'}
        onClose={() => { setStep('form'); setError(''); }}
        onVerify={handleVerifyOtp}
        email={formData.email}
        isLoading={isLoading || fpLoading}
        error={error}
      />
    </div>
  );
};

export default Signup;