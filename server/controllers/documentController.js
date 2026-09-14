const Document = require('../models/Document');
const Case = require('../models/Case');
const fs = require('fs');
const path = require('path');
const documentSecurityService = require('../services/documentSecurityService');
const auditLogService = require('../services/auditLogService');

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
      .populate('caseId', 'title assignedLawyer')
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

    // Generate Hash and Encrypt
    const tempPath = req.file.path;
    const finalPath = tempPath + '.enc';
    const fileHash = await documentSecurityService.generateFileHash(tempPath);
    const encResult = await documentSecurityService.encryptFile(tempPath, finalPath);
    
    // Remove unencrypted file
    fs.unlinkSync(tempPath);

    const newDocument = new Document({
      documentName,
      category,
      filePath: `/uploads/documents/${req.file.filename}.enc`,
      citizenOwner: req.user.id,
      fileHash,
      encryptionIV: encResult.iv,
      encryptionAuthTag: encResult.authTag
    });

    if (caseId) {
      newDocument.caseId = caseId;
    }

    const savedDoc = await newDocument.save();
    
    // Return populated doc
    const populatedDoc = await Document.findById(savedDoc._id).populate('caseId', 'title assignedLawyer');

    // Audit Log
    await auditLogService.logEvent({
      userId: req.user.id,
      role: 'Citizen',
      action: 'UPLOAD',
      documentId: savedDoc._id,
      legalMatterId: caseId || null,
      details: 'Document securely uploaded and encrypted'
    });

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
    if (error.kind === 'ObjectId') return res.status(404).json({ message: 'Document not found' });
    res.status(500).send('Server Error');
  }
};

// @route   GET /api/documents/:id/download
// @desc    Download a document (citizen owner)
// @access  Private (Citizen owner only)
exports.downloadDocument = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document not found' });
    
    if (doc.citizenOwner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to access this document' });
    }

    const filePath = path.join(__dirname, '..', doc.filePath);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File missing on server' });
    }

    // Verify Integrity
    if (doc.fileHash) {
       // If encrypted, the hash is of the UNENCRYPTED file (as we generated it before encryption).
       // So we can only verify after decryption.
    }

    await auditLogService.logEvent({
      userId: req.user.id,
      role: 'Citizen',
      action: 'DOWNLOAD',
      documentId: doc._id,
      legalMatterId: doc.caseId,
      details: 'Citizen downloaded their document'
    });

    if (doc.encryptionIV && doc.encryptionAuthTag) {
      const tmpPath = filePath + '.tmp.decrypted';
      await documentSecurityService.decryptFile(filePath, tmpPath, doc.encryptionIV, doc.encryptionAuthTag);
      
      // We can verify hash here
      if (doc.fileHash) {
          const currentHash = await documentSecurityService.generateFileHash(tmpPath);
          if (currentHash !== doc.fileHash) {
             fs.unlinkSync(tmpPath);
             await auditLogService.logEvent({
                userId: req.user.id,
                role: 'Citizen',
                action: 'VERIFY',
                documentId: doc._id,
                status: 'Failed',
                details: 'Integrity check failed during download'
             });
             return res.status(500).json({ message: 'Document integrity compromised.' });
          }
      }

      res.download(tmpPath, doc.documentName, (err) => {
        if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
      });
    } else {
      res.download(filePath, doc.documentName);
    }
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error during download');
  }
};

// @route   POST /api/documents/:id/versions
// @desc    Upload a new version of a document
// @access  Private (Citizen)
exports.uploadVersion = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const parentDoc = await Document.findById(req.params.id);
    if (!parentDoc) {
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: 'Parent document not found' });
    }

    if (parentDoc.citizenOwner.toString() !== req.user.id) {
      fs.unlinkSync(req.file.path);
      return res.status(403).json({ message: 'Not authorized' });
    }

    const tempPath = req.file.path;
    const finalPath = tempPath + '.enc';
    const fileHash = await documentSecurityService.generateFileHash(tempPath);
    const encResult = await documentSecurityService.encryptFile(tempPath, finalPath);
    
    fs.unlinkSync(tempPath);

    const newVersion = new Document({
      documentName: parentDoc.documentName,
      category: parentDoc.category,
      caseId: parentDoc.caseId,
      filePath: `/uploads/documents/${req.file.filename}.enc`,
      citizenOwner: req.user.id,
      fileHash,
      encryptionIV: encResult.iv,
      encryptionAuthTag: encResult.authTag,
      version: parentDoc.version + 1,
      parentDocumentId: parentDoc._id
    });

    const savedDoc = await newVersion.save();
    
    // Update parent document's version pointer or simply treat the new one as the latest. 
    // For simplicity, we just keep the new one and use parentDocumentId for history.
    // Let's actually update the parent to be the latest, or just return the new doc.
    // The query in getDocuments will just return all. To organize, getDocuments could return only latest versions.
    // But since the task is simple, just creating it is fine.

    await auditLogService.logEvent({
      userId: req.user.id,
      role: 'Citizen',
      action: 'UPLOAD',
      documentId: savedDoc._id,
      legalMatterId: parentDoc.caseId || null,
      details: `New version (v${savedDoc.version}) securely uploaded`
    });

    res.status(201).json({ success: true, data: savedDoc });
  } catch (error) {
    console.error(error.message);
    if (req.file) fs.unlinkSync(req.file.path);
    res.status(500).send('Server Error');
  }
};
