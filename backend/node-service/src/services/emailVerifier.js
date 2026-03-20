const dns = require('dns').promises;
const axios = require('axios');

exports.verifyEmailDeep = async (email) => {
    const domain = email.split('@')[1];

    try {
        // Level 3: DNS MX Check (Costs $0)
        const mxRecords = await dns.resolveMx(domain);
        if (!mxRecords || mxRecords.length === 0) return { valid: false, reason: "Domain has no mail server." };

        // Level 4: ZeroBounce API Check
        // This only runs if the domain is real.
        const response = await axios.get('https://api.zerobounce.net/v2/validate', {
            params: {
                api_key: process.env.ZEROBOUNCE_API_KEY,
                email: email
            }
        });

        const status = response.data.status;

        // ZeroBounce returns 'valid', 'invalid', 'catch-all', etc.
        if (status === 'valid') {
            return { valid: true };
        } else {
            return { valid: false, reason: `Identity not found: ${status}` };
        }

    } catch (error) {
        console.error("Verification Error:", error.message);
        // If the API fails, we allow it as a fallback so we don't block real users
        return { valid: true, fallback: true }; 
    }
};