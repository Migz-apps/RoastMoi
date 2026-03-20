import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, ArrowRight } from 'lucide-react';

/**
 * OtpModal
 * Props:
 *   isOpen    — boolean
 *   onClose   — () => void
 *   onVerify  — (code: string) => void
 *   email     — string shown in subtitle
 *   isLoading — boolean
 *   error     — string | null  (passed from parent, shown inside modal)
 */
const OtpModal = ({ isOpen, onClose, onVerify, email, isLoading, error }) => {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef([]);

  // Reset digits when modal opens
  useEffect(() => {
    if (isOpen) {
      setDigits(['', '', '', '', '', '']);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (index, value) => {
    // Accept only single digits
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = digit;
    setDigits(next);
    // Auto-advance
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length > 0) {
      const next = [...digits];
      pasted.split('').forEach((c, i) => { if (i < 6) next[i] = c; });
      setDigits(next);
      const focusIdx = Math.min(pasted.length, 5);
      inputRefs.current[focusIdx]?.focus();
    }
  };

  const code = digits.join('');
  const isComplete = code.length === 6;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center
                    p-6 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-sm bg-[var(--card)] border border-white/5
                   rounded-[2.5rem] p-8 relative shadow-2xl shadow-indigo-500/10"
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 opacity-30 hover:opacity-100
                     transition-opacity p-1"
        >
          <X size={20} />
        </button>

        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-black italic text-[var(--accent)]
                         uppercase tracking-tighter">
            Verify Inbox
          </h2>
          <p className="text-[10px] font-bold opacity-40 uppercase
                        tracking-widest mt-2">
            Code sent to{' '}
            <span className="text-[var(--accent)] not-italic normal-case tracking-normal">
              {email}
            </span>
          </p>
        </div>

        {/* Error from parent — the fix for Image 5 */}
        <AnimatePresence>
          {error && (
            <motion.div
              key="modal-err"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mb-5 p-3 bg-red-500/10 border border-red-500/20
                         rounded-2xl text-red-500 text-[10px] font-black
                         uppercase tracking-widest text-center"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 6 digit boxes */}
        <div className="flex justify-center gap-3 mb-8" onPaste={handlePaste}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={el => { inputRefs.current[i] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={e => handleChange(i, e.target.value)}
              onKeyDown={e => handleKeyDown(i, e)}
              className={`w-11 h-14 text-center text-2xl font-black
                          bg-indigo-50/50 dark:bg-black/30
                          border-2 rounded-2xl outline-none transition-all
                          ${d
                            ? 'border-[var(--accent)] text-[var(--accent)]'
                            : 'border-transparent focus:border-[var(--accent)]/40'}`}
            />
          ))}
        </div>

        {/* Verify button */}
        <button
          onClick={() => isComplete && !isLoading && onVerify(code)}
          disabled={!isComplete || isLoading}
          className="w-full py-4 bg-[var(--accent)] text-white dark:text-black
                     font-black rounded-2xl flex items-center justify-center gap-2
                     hover:brightness-110 active:scale-[0.98] transition-all
                     shadow-lg shadow-[var(--accent)]/20
                     disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isLoading
            ? <Loader2 className="animate-spin" size={20} />
            : <> ENTER ARENA <ArrowRight size={18} /> </>}
        </button>

        <p className="text-center mt-4 text-[9px] font-bold opacity-30
                      uppercase tracking-widest">
          Expires in 5 minutes · check spam folder too
        </p>
      </motion.div>
    </div>
  );
};

export default OtpModal;