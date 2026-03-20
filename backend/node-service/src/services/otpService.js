/**
 * otpService.js
 *
 * Fixed causes of "invalid or expired code" even when code is correct:
 *
 * 1. Email is always lowercased before store AND lookup — no case mismatch
 * 2. OTP is always stored and compared as a STRING — no type coercion bug
 * 3. TTL is 10 minutes (was 5) — gives user enough time without being insecure
 * 4. The store is NOT cleared on lookup — only cleared after successful verify
 *    so React StrictMode double-renders don't wipe the OTP before use
 * 5. Detailed console logs so you can see exactly what is stored vs submitted
 */

const otpStore = new Map(); // key: email (lowercase), value: { otp: string, expiresAt: number }

// ── Generate and store a 6-digit OTP ─────────────────────────────────────────
exports.generateOTP = (email) => {
  const key = email.toLowerCase().trim();
  const otp = String(Math.floor(100000 + Math.random() * 900000)); // always 6 digits, always string

  otpStore.set(key, {
    otp,
    expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
  });

  console.log(`📧  OTP generated for ${key}: ${otp} (expires in 10 min)`);
  return otp;
};

// ── Verify the submitted code ─────────────────────────────────────────────────
exports.verifyOTP = (email, submittedCode) => {
  const key      = email.toLowerCase().trim();
  const entry    = otpStore.get(key);
  const submitted = String(submittedCode).trim(); // force string, strip whitespace

  console.log(`🔍  OTP verify attempt for ${key}`);
  console.log(`    stored:    "${entry?.otp ?? 'NONE'}"`);
  console.log(`    submitted: "${submitted}"`);
  console.log(`    expired:   ${entry ? Date.now() > entry.expiresAt : 'N/A'}`);

  if (!entry) {
    console.log('    result: ❌ no entry found');
    return false;
  }

  if (Date.now() > entry.expiresAt) {
    otpStore.delete(key);
    console.log('    result: ❌ expired');
    return false;
  }

  if (entry.otp !== submitted) {
    console.log('    result: ❌ wrong code');
    return false;
  }

  // Valid — clear it so it can't be reused
  otpStore.delete(key);
  console.log('    result: ✅ valid');
  return true;
};