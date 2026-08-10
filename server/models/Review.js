const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  citizenId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  lawyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true },
  legalMatterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Case' },
  
  overallRating: { type: Number, required: true, min: 1, max: 5 },
  communicationRating: { type: Number, required: true, min: 1, max: 5 },
  professionalismRating: { type: Number, required: true, min: 1, max: 5 },
  transparencyRating: { type: Number, required: true, min: 1, max: 5 },
  valueRating: { type: Number, required: true, min: 1, max: 5 },
  
  title: { type: String, required: true },
  description: { type: String, required: true },
  
  isVerified: { type: Boolean, default: true }, // Assumed true if linked to a completed appointment
  isHidden: { type: Boolean, default: false } // For admin moderation
}, { timestamps: true });

// Ensure a citizen can only review a specific appointment once
reviewSchema.index({ citizenId: 1, appointmentId: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);
