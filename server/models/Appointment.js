const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  citizenId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  lawyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  legalMatterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Case', required: true },
  appointmentType: { 
    type: String, 
    required: true,
    enum: ['Initial Consultation', 'Follow-up', 'Document Review', 'Court Preparation', 'General Advice']
  },
  meetingMode: { 
    type: String, 
    required: true,
    enum: ['Online', 'Offline', 'Phone Call']
  },
  preferredDate: { type: Date, required: true },
  preferredTime: { type: String, required: true },
  confirmedDate: { type: Date },
  confirmedTime: { type: String },
  purpose: { type: String, required: true },
  notes: { type: String }, // Lawyer's notes pre/during meeting
  summary: { type: String }, // Summary after completion
  status: { 
    type: String, 
    enum: ['Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled'],
    default: 'Pending'
  },
  rejectionReason: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
