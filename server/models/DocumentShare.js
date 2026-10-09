const mongoose = require('mongoose');

const documentShareSchema = new mongoose.Schema({
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true
  },
  legalMatterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case',
    required: true
  },
  citizenId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lawyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['Active', 'Revoked', 'Expired'],
    default: 'Active'
  },
  permissions: [{
    type: String,
    enum: ['VIEW', 'DOWNLOAD', 'UPLOAD_NEW_VERSION'],
    default: ['VIEW']
  }],
  expiresAt: {
    type: Date
  },
  sharedAt: {
    type: Date,
    default: Date.now
  },
  revokedAt: {
    type: Date
  },
  lastViewedAt: {
    type: Date
  }
}, { timestamps: true });

module.exports = mongoose.model('DocumentShare', documentShareSchema);
