const mongoose = require('mongoose');

const courtOrderSchema = new mongoose.Schema({
  legalMatterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case',
    required: false
  },
  citizenOwner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  originalFileName: { type: String, required: true },
  storedFilePath: { type: String, required: true },
  uploadDate: { type: Date, default: Date.now },
  
  extractedText: { type: String },
  
  // AI Generated Sections
  aiSummary: {
    hearingSummary: String,
    whatHappened: [String],
    courtDirections: [String]
  },
  courtObservations: { type: String }, // General observations
  importantDates: [{
    label: String,
    dateValue: String
  }],
  nextSteps: { type: String },
  courtTerminology: [{
    term: String,
    explanation: String
  }],
  suggestedQuestions: [String],
  aiConfidenceNote: { 
    type: String, 
    default: "This explanation is AI-generated to help understand the court order. Please consult your advocate before making legal decisions." 
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('CourtOrder', courtOrderSchema);
