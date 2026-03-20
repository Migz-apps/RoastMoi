const express    = require('express');
const router     = express.Router();
const nodemailer = require('nodemailer');

// GET /api/diagnostics — shows real config errors. Remove in production.
router.get('/', async (req, res) => {
  const results = {};

  // Env check
  const cleanPass = (process.env.EMAIL_PASS || '').replace(/\s/g, '');
  results.env = {
    EMAIL_USER:   process.env.EMAIL_USER   ? '✅ set' : '❌ MISSING',
    EMAIL_PASS:   process.env.EMAIL_PASS   ? '✅ set' : '❌ MISSING',
    PASS_length:  cleanPass.length,
    PASS_had_spaces: process.env.EMAIL_PASS?.includes(' ') ? '⚠️ had spaces (auto-stripped)' : '✅ no spaces',
    JWT_SECRET:   process.env.JWT_SECRET   ? '✅ set' : '❌ MISSING',
    REFRESH_SECRET: process.env.REFRESH_SECRET ? '✅ set' : '❌ MISSING',
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ? '✅ set' : '❌ MISSING',
    WEBAUTHN_RP_ID:  process.env.WEBAUTHN_RP_ID  || '(default: localhost)',
    WEBAUTHN_ORIGIN: process.env.WEBAUTHN_ORIGIN || '(default: http://localhost:5173)',
  };

  // Mail test
  if (process.env.EMAIL_USER && cleanPass) {
    const t = nodemailer.createTransport({
      host: 'smtp.gmail.com', port: 465, secure: true,
      auth: { user: process.env.EMAIL_USER, pass: cleanPass },
    });
    try {
      await t.verify();
      results.mail = '✅ Gmail SMTP connected successfully';
    } catch (err) {
      results.mail      = `❌ Gmail SMTP failed: ${err.message}`;
      results.mail_hint = err.message.toLowerCase().includes('application-specific')
        ? 'Generate App Password at https://myaccount.google.com/apppasswords'
        : err.message.toLowerCase().includes('invalid login')
          ? 'Wrong password — use App Password, not Gmail login password'
          : 'Check credentials';
    }
  } else {
    results.mail = '❌ Skipped — EMAIL_USER or EMAIL_PASS not set';
  }

  res.json(results);
});

module.exports = router;