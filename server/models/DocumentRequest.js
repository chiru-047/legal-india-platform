const mongoose = require('mongoose');

const documentRequestSchema = new mongoose.Schema({
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case',
    required: true
  },
  requesterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  recipientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  documentType: {
    type: String,
    required: true,
    trim: true
  },
  reason: {
    type: String,
    required: true,
    trim: true
  },
  priority: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'MEDIUM'
  },
  dueDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['PENDING', 'SUBMITTED', 'APPROVED', 'REJECTED', 'CANCELLED', 'OVERDUE'],
    default: 'PENDING'
  },
  linkedDocumentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document'
  }
}, { timestamps: true });

module.exports = mongoose.model('DocumentRequest', documentRequestSchema);
