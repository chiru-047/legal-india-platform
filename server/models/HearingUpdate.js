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
  court: { type: String, required: true },
  summary: { type: String, required: true },
  nextHearingDate: { type: Date },
  status: { type: String, default: 'Scheduled' }, // e.g., Concluded, Adjourned, Scheduled
  attachments: [{ type: String }] // Array of URLs or file paths
}, { timestamps: true });

module.exports = mongoose.model('HearingUpdate', hearingUpdateSchema);
