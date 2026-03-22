const nodemailer = require('nodemailer');

const createTransporter = async () => {
  // Use ethereal for testing if real credentials are not provided
  let config = {
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  };

  // If we don't have credentials, create ethereal test account dynamically
  if (!process.env.SMTP_USER || process.env.SMTP_USER === 'test') {
    const testAccount = await nodemailer.createTestAccount();
    config.auth = {
      user: testAccount.user,
      pass: testAccount.pass,
    };
    console.log('Using Ethereal Email test account');
  }

  return nodemailer.createTransport(config);
};

const sendEmail = async (to, subject, html) => {
  try {
    const transporter = await createTransporter();
    
    const info = await transporter.sendMail({
      from: '"Mishra Legal & Tax Associates" <noreply@mishra-legal.com>',
      to,
      subject,
      html,
    });
    
    console.log('Message sent: %s', info.messageId);
    if (!process.env.SMTP_USER || process.env.SMTP_USER === 'test') {
      console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
    }
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};

module.exports = { sendEmail };
