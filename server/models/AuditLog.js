const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  role: {
    type: String,
    required: true
  },
  action: {
    type: String,
    enum: [
      'UPLOAD', 'SHARE', 'ACCESS', 'DOWNLOAD', 'REVOKE', 'VERIFY', 'INTEGRITY_FAILED',
      'CASE_CREATED', 'CASE_UPDATED', 'STATUS_CHANGED', 'HEARING_SCHEDULED', 'HEARING_COMPLETED',
      'HEARING_ADJOURNED', 'DEADLINE_CREATED', 'DEADLINE_COMPLETED', 'DEADLINE_MISSED',
      'CHECKLIST_UPDATED', 'LAWYER_ASSIGNED', 'LAWYER_REMOVED',
      'LOGIN_SUCCESS', 'LOGIN_FAILED', 'LOGOUT', 'PASSWORD_CHANGE', 'APPOINTMENT_CREATED'
    ],
    required: true
  },
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document'
  },
  legalMatterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case'
  },
  status: {
    type: String,
    enum: ['Success', 'Failed'],
    default: 'Success'
  },
  details: {
    type: String // Extra context
  }
}, { timestamps: true });

module.exports = mongoose.model('AuditLog', auditLogSchema);
