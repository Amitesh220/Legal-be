const mongoose = require('mongoose');

const formSubmissionSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['consultation', 'gst', 'income-tax', 'trademark', 'callback']
  },
  name: { type: String, required: true },
  email: { type: String },
  phone: { type: String, required: true },
  message: { type: String },
  
  // Specific fields
  service: { type: String },
  businessName: { type: String },
  pan: { type: String },
  aadhaar: { type: String },
  address: { type: String },
  turnover: { type: String },
  incomeSource: { type: String },
  brandName: { type: String },
  businessType: { type: String },
  preferredTime: { type: String },
  
  // File uploads
  documentUrl: { type: String },
  logoUrl: { type: String },
  
  status: {
    type: String,
    default: 'new'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('FormSubmission', formSubmissionSchema);
