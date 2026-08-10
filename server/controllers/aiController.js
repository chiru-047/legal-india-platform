const ChatHistory = require('../models/ChatHistory');
const geminiService = require('../services/geminiService');
const pdfService = require('../services/pdfService');
const fs = require('fs');
const Document = require('../models/Document');

// @route   POST /api/ai/chat
// @desc    Send a message to the AI and get a response
// @access  Private
exports.chat = async (req, res) => {
  try {
    const { message, sessionId, matterId, documentContext } = req.body;
    
    if (!message || !sessionId) {
      return res.status(400).json({ message: 'Message and sessionId are required' });
    }

    let extraContext = '';
    // If a documentContext is provided (for Document Explanation follow-up chat)
    if (documentContext) {
      extraContext += `
[HIDDEN SYSTEM CONTEXT - DO NOT SHOW TO USER]
The user is asking a follow-up question about a document they just uploaded. 
Here is the AI's original analysis of that document:
${documentContext}
[END CONTEXT]
`;
    }

    // If a matterId is provided, fetch its context silently
    if (matterId) {
      try {
        const { getMatterContext } = require('../services/aiMatterService'); // Lazy load to avoid circular dependencies if any
        const { matter, documentsText } = await getMatterContext(matterId, req.user.id);
        extraContext += `
[HIDDEN SYSTEM CONTEXT - DO NOT SHOW TO USER]
The user is currently viewing a specific Legal Matter. Keep this context in mind:
- Title: ${matter.title}
- Description: ${matter.description}
- Status: ${matter.status}
- Previous AI Summary: ${matter.lastAiSummary || 'None'}
- Documents: ${documentsText}
[END CONTEXT]
        `;
      } catch (err) {
        console.error("Failed to fetch matter context for chat:", err);
      }
    }

    // 1. Fetch chat history for this session from MongoDB
    const pastChats = await ChatHistory.find({ sessionId, userId: req.user.id })
      .sort({ createdAt: 1 })
      .lean();

    // Map to Gemini's expected format
    const formattedHistory = pastChats.map(chat => ({
      role: chat.role,
      parts: [{ text: chat.message }]
    }));

    // 2. Save user's new message to DB
    await ChatHistory.create({
      userId: req.user.id,
      sessionId,
      matterId: matterId || null,
      role: 'user',
      message
    });

    // 3. Call Gemini Service (inject extra context into the prompt if this is a new session or every turn)
    const promptWithContext = extraContext ? extraContext + '\n\n' + message : message;
    const aiResponseText = await geminiService.generateChatResponse(promptWithContext, formattedHistory);

    // 4. Save AI's response to DB
    const aiMessage = await ChatHistory.create({
      userId: req.user.id,
      sessionId,
      matterId: matterId || null,
      role: 'model',
      message: aiResponseText
    });

    res.json({ success: true, data: aiMessage });
  } catch (error) {
    console.error('AI Chat Error:', error);
    res.status(500).json({ message: 'Failed to communicate with AI Assistant.' });
  }
};

// @route   GET /api/ai/history
// @desc    Get all unique sessions or messages for a session
// @access  Private
exports.getHistory = async (req, res) => {
  try {
    const { sessionId } = req.query;

    if (sessionId) {
      // Get messages for a specific session
      const history = await ChatHistory.find({ userId: req.user.id, sessionId }).sort({ createdAt: 1 });
      return res.json({ success: true, data: history });
    } else {
      // Get a list of unique sessions (aggregate by sessionId, get first message)
      const sessions = await ChatHistory.aggregate([
        { $match: { userId: req.user._id } }, // Note: aggregate needs actual ObjectId
        { $sort: { createdAt: 1 } },
        { 
          $group: { 
            _id: "$sessionId", 
            firstMessage: { $first: "$message" },
            createdAt: { $first: "$createdAt" },
            updatedAt: { $last: "$createdAt" }
          }
        },
        { $sort: { updatedAt: -1 } }
      ]);
      
      return res.json({ success: true, data: sessions });
    }
  } catch (error) {
    console.error('History Fetch Error:', error);
    res.status(500).send('Server Error');
  }
};

// @route   DELETE /api/ai/history
// @desc    Clear a chat session
// @access  Private
exports.clearHistory = async (req, res) => {
  try {
    const { sessionId } = req.query;
    if (!sessionId) {
      return res.status(400).json({ message: 'sessionId is required' });
    }

    await ChatHistory.deleteMany({ userId: req.user.id, sessionId });
    res.json({ success: true, message: 'Chat history cleared' });
  } catch (error) {
    console.error('Clear History Error:', error);
    res.status(500).send('Server Error');
  }
};

// @route   POST /api/ai/explain-document
// @desc    Upload a PDF, extract text, and get AI explanation
// @access  Private
exports.explainDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a PDF document.' });
    }

    // 1. Pass the PDF file directly to Gemini which supports native OCR and PDF parsing
    const explanation = await geminiService.explainDocument(req.file.path);

    // 2. Save the document to DB instead of deleting it
    const sessionId = `doc_chat_${Date.now()}`;
    const newDoc = await Document.create({
      documentName: req.file.originalname,
      category: 'Other',
      filePath: req.file.filename,
      citizenOwner: req.user.id,
      aiSummary: explanation,
      chatSessionId: sessionId
    });

    res.json({ success: true, data: { explanation, sessionId, documentId: newDoc._id } });
  } catch (error) {
    console.error('Doc Explainer Error:', error);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: error.message || 'Failed to analyze document.' });
  }
};

// @route   GET /api/ai/saved-documents
// @desc    Get all saved documents that have AI summaries
// @access  Private
exports.getSavedDocuments = async (req, res) => {
  try {
    const docs = await Document.find({ 
      citizenOwner: req.user.id, 
      aiSummary: { $exists: true, $ne: '' } 
    }).sort({ createdAt: -1 });
    
    res.json({ success: true, data: docs });
  } catch (error) {
    console.error('Fetch Saved Docs Error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @route   DELETE /api/ai/saved-documents/:id
// @desc    Delete a saved document and its chat history
// @access  Private
exports.deleteSavedDocument = async (req, res) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id, citizenOwner: req.user.id });
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    // Delete chat history associated with this document
    if (doc.chatSessionId) {
      await ChatHistory.deleteMany({ userId: req.user.id, sessionId: doc.chatSessionId });
    }

    // Delete file from disk
    const path = require('path');
    const fullPath = path.join(__dirname, '..', 'uploads', 'documents', doc.filePath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }

    await doc.deleteOne();
    res.json({ success: true, message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Delete Saved Doc Error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

