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
    enum: ['Draft', 'Filed', 'Under Review', 'Hearing Scheduled', 'Hearing Completed', 'Order Awaited', 'Order Issued', 'Closed'],
    default: 'Draft'
  },
  priority: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'MEDIUM'
  },
  priorityScore: {
    type: Number,
    default: 0
  },
  priorityReasons: [{
    type: String
  }],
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
  tags: [{
    type: String,
    trim: true
  }],
  healthStatus: {
    type: String,
    enum: ['ON_TRACK', 'NEEDS_ATTENTION', 'AT_RISK', 'CRITICAL'],
    default: 'ON_TRACK'
  },
  progressPercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  // AI Tracking Fields
  lastAiInteraction: { type: Date },
  lastAiSummary: { type: String },
  lastAiAnalysisDate: { type: Date },
  aiConversationCount: { type: Number, default: 0 },
  deadlines: [{
    title: { type: String, required: true },
    date: { type: Date, required: true },
    status: { type: String, enum: ['Pending', 'Completed', 'Overdue'], default: 'Pending' }
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Case', caseSchema);
