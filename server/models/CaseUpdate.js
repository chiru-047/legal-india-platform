const mongoose = require('mongoose');

const caseUpdateSchema = new mongoose.Schema({
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case',
    required: true
  },
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  message: {
    type: String,
    required: true
  },
  visibility: {
    type: String,
    enum: ['PUBLIC', 'LAWYER_ONLY'],
    default: 'PUBLIC'
  }
}, { timestamps: true });

module.exports = mongoose.model('CaseUpdate', caseUpdateSchema);
