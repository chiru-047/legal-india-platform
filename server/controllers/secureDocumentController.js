const documentSharingService = require('../services/documentSharingService');
const auditLogService = require('../services/auditLogService');
const documentSecurityService = require('../services/documentSecurityService');
const DocumentShare = require('../models/DocumentShare');
const AuditLog = require('../models/AuditLog');
const Document = require('../models/Document');
const path = require('path');
const fs = require('fs');

exports.shareDocument = async (req, res) => {
  try {
    const { id: documentId } = req.params;
    const { lawyerId } = req.body;
    const citizenId = req.user.id;

    if (!lawyerId) return res.status(400).json({ success: false, message: 'Lawyer ID required' });

    const share = await documentSharingService.shareDocument(citizenId, lawyerId, documentId);
    res.status(200).json({ success: true, share });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.revokeShare = async (req, res) => {
  try {
    const { id: documentId, lawyerId } = req.params;
    const citizenId = req.user.id;

    await documentSharingService.revokeShare(citizenId, lawyerId, documentId);
    res.status(200).json({ success: true, message: 'Access revoked successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getShares = async (req, res) => {
  try {
    const { id: documentId } = req.params;
    const citizenId = req.user.id;

    // Verify document ownership
    const doc = await Document.findOne({ _id: documentId, citizenOwner: citizenId });
    if (!doc) return res.status(403).json({ success: false, message: 'Unauthorized' });

    const shares = await DocumentShare.find({ documentId }).populate('lawyerId', 'name email');
    res.status(200).json({ success: true, shares });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.getAuditLog = async (req, res) => {
  try {
    const { id: documentId } = req.params;
    const citizenId = req.user.id;

    // Verify document ownership
    const doc = await Document.findOne({ _id: documentId, citizenOwner: citizenId });
    if (!doc) return res.status(403).json({ success: false, message: 'Unauthorized' });

    const logs = await AuditLog.find({ documentId }).sort({ createdAt: -1 }).populate('userId', 'name role');
    res.status(200).json({ success: true, logs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.getSharedDocumentsForLawyer = async (req, res) => {
  try {
    const { matterId } = req.params;
    const lawyerId = req.user.id;

    const shares = await DocumentShare.find({ 
      legalMatterId: matterId, 
      lawyerId, 
      status: 'Active' 
    }).populate('documentId', 'documentName category fileHash createdAt');

    // Filter out shares where the document was deleted
    const validShares = shares.filter(share => share.documentId != null);

    res.status(200).json({ success: true, documents: validShares.map(s => s.documentId) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.secureDownload = async (req, res) => {
  try {
    const { id: documentId } = req.params;
    const lawyerId = req.user.id;

    // 1. Verify Lawyer has active share and is still assigned
    const share = await documentSharingService.verifyAccess(lawyerId, documentId);
    if (!share) {
      await auditLogService.logEvent({
        userId: lawyerId,
        role: 'Lawyer',
        action: 'ACCESS',
        documentId,
        status: 'Failed',
        details: 'Unauthorized secure download attempt'
      });
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // 2. Fetch Document
    const document = await Document.findById(documentId);
    if (!document) return res.status(404).json({ success: false, message: 'Document not found' });

    // 3. Log access
    await auditLogService.logEvent({
      userId: lawyerId,
      role: 'Lawyer',
      action: 'DOWNLOAD',
      documentId,
      legalMatterId: share.legalMatterId,
      details: 'Securely downloaded'
    });

    const filePath = path.resolve(__dirname, '..', document.filePath);

    // 4. Verify Integrity (calculate hash on the fly)
    if (document.fileHash) {
      const currentHash = await documentSecurityService.generateFileHash(filePath);
      if (currentHash !== document.fileHash) {
        await auditLogService.logEvent({
          userId: lawyerId,
          role: 'Lawyer',
          action: 'VERIFY',
          documentId,
          legalMatterId: share.legalMatterId,
          status: 'Failed',
          details: 'Integrity check failed during download'
        });
        return res.status(500).json({ success: false, message: 'Document integrity compromised. Download aborted.' });
      }
    }

    // 5. Decrypt and serve (if encrypted)
    if (document.encryptionIV && document.encryptionAuthTag) {
       // Ideally stream decrypted content to response
       // For simplicity in this demo, we can send the file directly if it wasn't actually encrypted on disk,
       // OR we decrypt it to a tmp file and serve it.
       // Let's assume we implement the streaming or tmp file logic here:
       const tmpPath = filePath + '.tmp.decrypted';
       await documentSecurityService.decryptFile(filePath, tmpPath, document.encryptionIV, document.encryptionAuthTag);
       
       res.download(tmpPath, document.documentName, (err) => {
           // Cleanup tmp file after download
           if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
       });
    } else {
       // Not encrypted (legacy document)
       res.download(filePath, document.documentName);
    }

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error during secure download' });
  }
};
