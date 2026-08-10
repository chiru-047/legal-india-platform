const Document = require('../models/Document');
const Case = require('../models/Case');
const fs = require('fs');
const path = require('path');

// @route   GET /api/documents
// @desc    Get all documents for the logged-in citizen
// @access  Private (Citizen)
exports.getDocuments = async (req, res) => {
  try {
    const { search, category, caseId } = req.query;
    
    let query = { citizenOwner: req.user.id };

    if (category) query.category = category;
    if (caseId) query.caseId = caseId;
    if (search) {
      query.documentName = { $regex: search, $options: 'i' };
    }

    const documents = await Document.find(query)
      .populate('caseId', 'title')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: documents.length, data: documents });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};

// @route   POST /api/documents
// @desc    Upload a new document
// @access  Private (Citizen)
exports.uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { documentName, category, caseId } = req.body;

    if (!documentName || !category) {
      // Clean up uploaded file if validation fails
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'Document name and category are required' });
    }

    // Verify case ownership if caseId is provided
    if (caseId) {
      const caseItem = await Case.findById(caseId);
      if (!caseItem || caseItem.citizenOwner.toString() !== req.user.id) {
        fs.unlinkSync(req.file.path);
        return res.status(403).json({ message: 'Invalid case ID or not authorized' });
      }
    }

    const newDocument = new Document({
      documentName,
      category,
      filePath: `/uploads/documents/${req.file.filename}`,
      citizenOwner: req.user.id
    });

    if (caseId) {
      newDocument.caseId = caseId;
    }

    const savedDoc = await newDocument.save();
    
    // Return populated doc
    const populatedDoc = await Document.findById(savedDoc._id).populate('caseId', 'title');

    res.status(201).json({ success: true, data: populatedDoc });
  } catch (error) {
    console.error(error.message);
    if (req.file) fs.unlinkSync(req.file.path);
    res.status(500).send('Server Error');
  }
};

// @route   DELETE /api/documents/:id
// @desc    Delete a document
// @access  Private (Citizen owner only)
exports.deleteDocument = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);

    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    if (doc.citizenOwner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this document' });
    }

    // Attempt to delete file from filesystem
    const filePath = path.join(__dirname, '..', doc.filePath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await Document.deleteOne({ _id: req.params.id });

    res.json({ success: true, message: 'Document deleted successfully' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};
