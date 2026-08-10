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
  }
}, {
  timestamps: true // Gives us uploadDate as createdAt
});

module.exports = mongoose.model('Document', documentSchema);
