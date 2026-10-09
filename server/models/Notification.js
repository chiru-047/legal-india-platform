const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['APPOINTMENT_REMINDER', 'DEADLINE_ALERT', 'GENERAL', 'NEW_APPOINTMENT_REQUEST', 'SYSTEM_ALERT', 'APPOINTMENT_ACCEPTED', 'DOCUMENT_VIEWED', 'DOCUMENT_SHARED'],
    default: 'GENERAL'
  },
  message: {
    type: String,
    required: true
  },
  referenceId: {
    type: mongoose.Schema.Types.ObjectId, // Could be Appointment ID, Case ID
    required: false
  },
  referenceModel: {
    type: String,
    enum: ['Appointment', 'Case', 'Document'],
    required: false
  },
  isRead: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
