const mongoose = require('mongoose');

const caseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  caseType: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Draft', 'Filed', 'In Progress', 'Hearing Scheduled', 'Awaiting Order', 'Closed'],
    default: 'Draft'
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  filingDate: {
    type: Date
  },
  hearingDate: {
    type: Date
  },
  courtName: {
    type: String,
    trim: true
  },
  city: {
    type: String,
    trim: true
  },
  assignedLawyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  citizenOwner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  notes: {
    type: String
  },
  // AI Tracking Fields
  lastAiInteraction: { type: Date },
  lastAiSummary: { type: String },
  lastAiAnalysisDate: { type: Date },
  aiConversationCount: { type: Number, default: 0 }
}, {
  timestamps: true
});

module.exports = mongoose.model('Case', caseSchema);
