import nodemailer from 'nodemailer';

export const sendOtpMail = async (email, otp) => {
  const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

transporter.verify((error, success) => {
  if (error) console.log('SMTP ERROR', error);
  else console.log('SMTP READY');
});

  console.log('MAIL ENV CHECK:', {
    EMAIL_USER: process.env.EMAIL_USER,
    EMAIL_PASS: process.env.EMAIL_PASS ? 'LOADED' : 'MISSING'
  });

  await transporter.sendMail({
    from: `"Verbion" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Your OTP Verification Code',
    html: `
      <h2>OTP Verification</h2>
      <p>Your OTP is:</p>
      <h1>${otp}</h1>
      <p>This OTP is valid for 2 minutes.</p>
    `
  });
};

