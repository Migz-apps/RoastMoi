const nodemailer = require('nodemailer');

// Strip spaces — Gmail shows App Passwords as "xxxx xxxx xxxx xxxx"
// but SMTP needs them without spaces
const cleanPass = (process.env.EMAIL_PASS || '').replace(/\s/g, '');

if (!process.env.EMAIL_USER || !cleanPass) {
  console.error(
    '\n❌  MAIL CONFIG MISSING\n' +
    '   Add to .env:\n' +
    '   EMAIL_USER=yourgmail@gmail.com\n' +
    '   EMAIL_PASS=yourapppassword\n' +
    '   Generate: https://myaccount.google.com/apppasswords\n'
  );
}

const transporter = nodemailer.createTransport({
  host:   'smtp.gmail.com',
  port:   465,
  secure: true,
  auth: { user: process.env.EMAIL_USER, pass: cleanPass },
  connectionTimeout: 10000,
  greetingTimeout:   10000,
  socketTimeout:     15000,
});

transporter.verify((err) => {
  if (err) {
    console.error('\n❌  Mail transporter FAILED:', err.message);
    if (err.message.toLowerCase().includes('application-specific password')) {
      console.error('   FIX: Go to https://myaccount.google.com/apppasswords → generate for "Mail"\n');
    } else if (err.message.toLowerCase().includes('invalid login')) {
      console.error('   FIX: EMAIL_PASS must be a Gmail App Password, NOT your Gmail login password\n');
    }
  } else {
    console.log('✅  Mail ready —', process.env.EMAIL_USER);
  }
});

exports.sendOTPEmail = async (email, otp) => {
  try {
    const info = await transporter.sendMail({
      from:    `"ROASTMOI Arena" <${process.env.EMAIL_USER}>`,
      to:      email,
      subject: 'Your Entrance Key to the Arena',
      html: `
        <div style="font-family:sans-serif;background:#0a0a0a;color:#fff;
                    padding:40px;text-align:center;border-radius:16px;max-width:480px;margin:auto;">
          <h1 style="color:#818cf8;font-style:italic;margin-bottom:4px;">ROASTMOI</h1>
          <p style="opacity:0.5;font-size:11px;letter-spacing:0.2em;
                    text-transform:uppercase;margin-bottom:32px;">Arena Verification</p>
          <div style="font-size:42px;font-weight:900;letter-spacing:14px;color:#818cf8;
                      background:#1e1e2e;padding:28px;border-radius:16px;
                      display:inline-block;margin-bottom:24px;">${otp}</div>
          <p style="opacity:0.5;font-size:12px;line-height:1.8;">
            Expires in <strong>5 minutes</strong>. If this wasn't you, ignore it.
          </p>
        </div>
      `,
    });
    console.log('✅  OTP sent to', email, '| ID:', info.messageId);
    return info;
  } catch (err) {
    console.error('❌  OTP send failed for', email, ':', err.message);
    throw err;
  }
};

exports.sendPasswordResetEmail = async (email, resetLink) => {
  try {
    const info = await transporter.sendMail({
      from:    `"ROASTMOI Arena" <${process.env.EMAIL_USER}>`,
      to:      email,
      subject: 'Reset Your Arena Key',
      html: `
        <div style="font-family:sans-serif;background:#0a0a0a;color:#fff;
                    padding:40px;text-align:center;border-radius:16px;max-width:480px;margin:auto;">
          <h1 style="color:#818cf8;font-style:italic;margin-bottom:4px;">ROASTMOI</h1>
          <p style="opacity:0.7;margin-bottom:28px;line-height:1.8;">
            Key reset requested. Link expires in <strong>1 hour</strong>.
          </p>
          <a href="${resetLink}"
             style="display:inline-block;background:#818cf8;color:#000;font-weight:900;
                    text-decoration:none;padding:16px 40px;border-radius:50px;
                    font-size:13px;text-transform:uppercase;">RESET MY KEY</a>
          <p style="opacity:0.3;font-size:11px;margin-top:32px;">Didn't request this? Ignore it.</p>
        </div>
      `,
    });
    console.log('✅  Reset email sent to', email);
    return info;
  } catch (err) {
    console.error('❌  Reset email failed for', email, ':', err.message);
    throw err;
  }
};