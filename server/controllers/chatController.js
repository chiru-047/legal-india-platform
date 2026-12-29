const Message = require('../models/Message');
const Case = require('../models/Case');
const User = require('../models/User');

// Get chat contacts (cases where user is involved and a lawyer is assigned)
exports.getContacts = async (req, res) => {
  try {
    const isLawyer = req.user.role === 'lawyer';
    const query = isLawyer 
      ? { assignedLawyer: req.user.id } 
      : { citizenOwner: req.user.id, assignedLawyer: { $exists: true, $ne: null } };

    const cases = await Case.find(query)
      .populate('citizenOwner', 'fullName profilePicture')
      .populate('assignedLawyer', 'fullName profilePicture');

    const contacts = await Promise.all(cases.map(async (c) => {
      // Find latest message for this case
      const latestMessage = await Message.findOne({ caseId: c._id }).sort({ createdAt: -1 });
      
      const otherPerson = isLawyer ? c.citizenOwner : c.assignedLawyer;
      // Add sample dp if missing
      const dp = otherPerson.profilePicture || `https://ui-avatars.com/api/?name=${encodeURIComponent(otherPerson.fullName)}&background=random&rounded=true`;
      
      return {
        caseId: c._id,
        caseTitle: c.title,
        contactId: otherPerson._id,
        contactName: otherPerson.fullName,
        contactDp: dp,
        latestMessage: latestMessage ? latestMessage.content : 'No messages yet',
        latestMessageTime: latestMessage ? latestMessage.createdAt : c.createdAt
      };
    }));

    // Sort by latest message time
    contacts.sort((a, b) => new Date(b.latestMessageTime) - new Date(a.latestMessageTime));

    res.json({ success: true, data: contacts });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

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

    // Create a global notification for the receiver
    try {
      const Notification = require('../models/Notification');
      await Notification.create({
        recipient: receiverId,
        type: 'GENERAL',
        message: `New message from ${populatedMessage.sender.fullName}: ${content.substring(0, 30)}${content.length > 30 ? '...' : ''}`,
        referenceId: caseId
      });
    } catch (notifErr) {
      console.error('Failed to create notification for message:', notifErr);
    }

    res.status(201).json({ success: true, data: populatedMessage });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Edit a message
exports.updateMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Message cannot be empty' });
    }

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    if (message.sender.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to edit this message' });
    }

    message.content = content;
    await message.save();

    const populatedMessage = await Message.findById(message._id).populate('sender', 'fullName role');
    res.json({ success: true, data: populatedMessage });
  } catch (error) {
    console.error('Update message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete a message
exports.deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    if (message.sender.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this message' });
    }

    await Message.findByIdAndDelete(messageId);
    res.json({ success: true, message: 'Message deleted successfully' });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Clear entire chat for a case
exports.clearChat = async (req, res) => {
  try {
    const { caseId } = req.params;

    const legalMatter = await Case.findById(caseId);
    if (!legalMatter) {
      return res.status(404).json({ message: 'Case not found' });
    }

    if (legalMatter.citizenOwner.toString() !== req.user.id && 
        legalMatter.assignedLawyer?.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized to clear this chat' });
    }

    await Message.deleteMany({ caseId });
    res.json({ success: true, message: 'Chat cleared successfully' });
  } catch (error) {
    console.error('Clear chat error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
