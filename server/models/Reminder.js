const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  referenceId: {
    type: mongoose.Schema.Types.ObjectId, // ID of the Appointment or Deadline
    required: true,
    refPath: 'referenceModel'
  },
  referenceModel: {
    type: String,
    enum: ['Appointment', 'Case'],
    required: true
  },
  type: {
    type: String,
    enum: ['24H_APPOINTMENT', '1H_APPOINTMENT', 'DEADLINE'],
    required: true
  },
  scheduledFor: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['PENDING', 'SENT', 'CANCELLED'],
    default: 'PENDING'
  }
}, { timestamps: true });

module.exports = mongoose.model('Reminder', reminderSchema);
