const mongoose = require('mongoose');

const caseChecklistItemSchema = new mongoose.Schema({
  legalMatterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  linkedDocumentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document'
  }
}, { timestamps: true });

module.exports = mongoose.model('CaseChecklistItem', caseChecklistItemSchema);
