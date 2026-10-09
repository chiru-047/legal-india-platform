const Message = require('../models/Message');
const Case = require('../models/Case');

// Get chat history for a specific case
exports.getMessages = async (req, res) => {
  try {
    const { caseId } = req.params;
    
    // Verify user is part of the case
    const legalMatter = await Case.findById(caseId);
    if (!legalMatter) {
      return res.status(404).json({ message: 'Case not found' });
    }

    if (legalMatter.citizenOwner.toString() !== req.user.id && 
        legalMatter.assignedLawyer?.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized access to this chat' });
    }

    const messages = await Message.find({ caseId })
      .populate('sender', 'fullName role')
      .sort({ createdAt: 1 });

    // Mark messages as read
    await Message.updateMany(
      { caseId, receiver: req.user.id, isRead: false },
      { $set: { isRead: true } }
    );

    res.json({ success: true, data: messages });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Send a new message
exports.sendMessage = async (req, res) => {
  try {
    const { caseId } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Message cannot be empty' });
    }

    const legalMatter = await Case.findById(caseId);
    if (!legalMatter) {
      return res.status(404).json({ message: 'Case not found' });
    }

    let receiverId = null;
    if (req.user.id === legalMatter.citizenOwner.toString()) {
      receiverId = legalMatter.assignedLawyer;
    } else if (req.user.id === legalMatter.assignedLawyer?.toString()) {
      receiverId = legalMatter.citizenOwner;
    } else {
      return res.status(403).json({ message: 'Unauthorized to send messages in this case' });
    }

    if (!receiverId) {
      return res.status(400).json({ message: 'No recipient available (lawyer not assigned yet)' });
    }

    const message = await Message.create({
      caseId,
      sender: req.user.id,
      receiver: receiverId,
      content
    });

    const populatedMessage = await Message.findById(message._id).populate('sender', 'fullName role');

    res.status(201).json({ success: true, data: populatedMessage });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
