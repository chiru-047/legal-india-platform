const mongoose = require('mongoose');

const chatHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sessionId: {
    type: String,
    required: true,
    index: true
  },
  matterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Case', // Links to the Legal Matter
    default: null
  },
  role: {
    type: String,
    enum: ['user', 'model'],
    required: true
  },
  message: {
    type: String,
    required: true
  }
}, {
  timestamps: true // Automatically adds createdAt and updatedAt
});

module.exports = mongoose.model('ChatHistory', chatHistorySchema);
