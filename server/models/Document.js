const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  documentName: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    enum: ['Evidence', 'Invoice', 'Notice', 'Court Order', 'Identity Proof', 'Communication', 'Other'],
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case',
    required: false
  },
  citizenOwner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  aiSummary: {
    type: String
  },
  chatSessionId: {
    type: String
  },
  fileHash: {
    type: String // SHA-256 hash for integrity
  },
  encryptionIV: {
    type: String // AES-256-GCM IV
  },
  encryptionAuthTag: {
    type: String // AES-256-GCM Auth Tag
  },
  version: {
    type: Number,
    default: 1
  },
  parentDocumentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document'
  }
}, {
  timestamps: true // Gives us uploadDate as createdAt
});

module.exports = mongoose.model('Document', documentSchema);
