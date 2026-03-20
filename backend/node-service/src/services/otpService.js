const crypto = require('crypto');

// Using a simple Map for memory storage (Use Redis in production if possible)
const otpStore = new Map();

exports.generateOTP = (email) => {
    const otp = crypto.randomInt(100000, 999999).toString();
    const expires = Date.now() + 5 * 60 * 1000; // 5 minute expiry
    otpStore.set(email, { otp, expires });
    return otp;
};

exports.verifyOTP = (email, userOtp) => {
    const data = otpStore.get(email);
    if (!data) return false;
    if (Date.now() > data.expires) {
        otpStore.delete(email);
        return false;
    }
    const isValid = data.otp === userOtp;
    if (isValid) otpStore.delete(email); // Clean up after use
    return isValid;
};