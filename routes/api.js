const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const FormSubmission = require('../models/FormSubmission');
const { sendEmail } = require('../utils/mailer');
const fs = require('fs');

// Ensure uploads dir exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

const processSubmission = async (req, res, type, fileFields = []) => {
  try {
    const data = { ...req.body, type };

    if (req.files) {
      fileFields.forEach(field => {
        if (req.files[field]) {
          data[field] = req.files[field][0].path;
        }
      });
    }

    const submission = new FormSubmission(data);
    await submission.save();

    // Send emails
    const advocateEmail = process.env.ADVOCATE_EMAIL || 'advocate@example.com';
    const emailSubject = `New ${type.toUpperCase()} Submission from ${data.name || data.businessName}`;
    const emailHtml = `<h3>New Submission</h3><pre>${JSON.stringify(data, null, 2)}</pre>`;
    
    await sendEmail(advocateEmail, emailSubject, emailHtml);

    if (data.email) {
      await sendEmail(
        data.email,
        "Thank you for contacting Mishra Legal & Tax Associates",
        "<p>Thank you for contacting Mishra Legal & Tax Associates. We have received your details and will get back to you within 24 hours.</p>"
      );
    }

    res.status(201).json({ success: true, message: 'Submission received successfully' });
  } catch (error) {
    console.error('Submission error:', error);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
};

// Routes
router.post('/forms/consultation', upload.none(), (req, res) => processSubmission(req, res, 'consultation'));
router.post('/forms/gst-registration', upload.fields([{ name: 'documentUrl', maxCount: 1 }]), (req, res) => processSubmission(req, res, 'gst', ['documentUrl']));
router.post('/forms/income-tax', upload.fields([{ name: 'documentUrl', maxCount: 1 }]), (req, res) => processSubmission(req, res, 'income-tax', ['documentUrl']));
router.post('/forms/trademark', upload.fields([{ name: 'logoUrl', maxCount: 1 }]), (req, res) => processSubmission(req, res, 'trademark', ['logoUrl']));
router.post('/forms/callback', upload.none(), (req, res) => processSubmission(req, res, 'callback'));

module.exports = router;
