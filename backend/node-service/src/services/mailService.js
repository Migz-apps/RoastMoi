const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail', // Or your preferred provider
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

exports.sendOTPEmail = async (email, otp) => {
    const mailOptions = {
        from: '"ROASTMOI Arena" <no-reply@roastmoi.com>',
        to: email,
        subject: 'Your Entrance Key to the Arena',
        html: `
            <div style="font-family: sans-serif; text-align: center; color: #fff; background: #000; padding: 20px;">
                <h1>WELCOME TO THE ARENA</h1>
                <p>Use the code below to verify your identity:</p>
                <div style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #ff0055;">${otp}</div>
                <p>This code expires in 5 minutes.</p>
            </div>
        `
    };
    return transporter.sendMail(mailOptions);
};