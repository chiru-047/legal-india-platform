const mongoose = require('mongoose');

const hearingUpdateSchema = new mongoose.Schema({
  legalMatterId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Case',
    required: true 
  },
  lawyerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true 
  },
  date: { type: Date, required: true },
  time: { type: String }, // format HH:MM
  court: { type: String, required: true },
  summary: { type: String, required: true }, // Used as notes/summary
  purpose: { type: String },
  outcome: { type: String },
  citizenVisibility: { type: Boolean, default: true },
  nextHearingDate: { type: Date },
  status: { type: String, enum: ['Scheduled', 'Completed', 'Adjourned', 'Cancelled', 'Missed'], default: 'Scheduled' },
  attachments: [{ type: String }] // Array of URLs or file paths
}, { timestamps: true });

module.exports = mongoose.model('HearingUpdate', hearingUpdateSchema);
