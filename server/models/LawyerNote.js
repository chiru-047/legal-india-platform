const mongoose = require('mongoose');

const lawyerNoteSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  legalMatterId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Case',
    required: true 
  },
  lawyerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true 
  },
  visibility: {
    type: String,
    enum: ['Private', 'SharedWithCitizen'],
    default: 'Private'
  }
}, { timestamps: true });

module.exports = mongoose.model('LawyerNote', lawyerNoteSchema);
