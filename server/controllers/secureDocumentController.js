const documentSharingService = require('../services/documentSharingService');
const auditLogService = require('../services/auditLogService');
const documentSecurityService = require('../services/documentSecurityService');
const DocumentShare = require('../models/DocumentShare');
const AuditLog = require('../models/AuditLog');
const Document = require('../models/Document');
const User = require('../models/User');
const path = require('path');
const fs = require('fs');
const archiver = require('archiver');
archiver.registerFormat('zip-encrypted', require('archiver-zip-encrypted'));
const notificationService = require('../services/notificationService');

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

exports.getAllSharedDocumentsForLawyer = async (req, res) => {
  try {
    const lawyerId = req.user.id;

    const shares = await DocumentShare.find({ 
      lawyerId, 
      status: 'Active' 
    })
    .populate('documentId', 'documentName category fileHash createdAt')
    .populate('citizenId', 'fullName email')
    .populate('legalMatterId', 'title');

    // Filter out shares where the document or citizen was deleted
    const validShares = shares.filter(share => share.documentId != null && share.citizenId != null);

    res.status(200).json({ success: true, documents: validShares });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.secureDownload = async (req, res) => {
  try {
    const { id: documentId } = req.params;
    const { action } = req.query;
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

    // 3. Log access and notify
    await auditLogService.logEvent({
      userId: lawyerId,
      role: 'Lawyer',
      action: 'DOWNLOAD',
      documentId,
      legalMatterId: share.legalMatterId,
      details: 'Securely downloaded'
    });

    share.lastViewedAt = new Date();
    await share.save();

    // Ensure we have lawyer's name
    const downloadingLawyer = await User.findById(lawyerId).select('fullName');
    
    await notificationService.createNotification({
      recipient: document.citizenOwner,
      type: 'DOCUMENT_VIEWED',
      message: `Your document "${document.documentName}" was just viewed and downloaded by ${downloadingLawyer ? downloadingLawyer.fullName : 'your lawyer'}.`,
      referenceId: documentId
    });

    const filePath = path.join(__dirname, '..', document.filePath);


    const lawyer = await User.findById(lawyerId);
    if (!lawyer) return res.status(404).json({ success: false, message: 'Lawyer not found' });

    // Generate secure password: First 4 letters of name (uppercase) + Date of Birth (DDMMYYYY)
    // Strictly enforced as per requirements. If missing, throws an error or uses a default.
    let password = lawyer.email; // Final desperate fallback
    
    if (lawyer.fullName && lawyer.dateOfBirth) {
        const namePart = lawyer.fullName.replace(/[^a-zA-Z]/g, '').substring(0, 4).toUpperCase();
        const dob = new Date(lawyer.dateOfBirth);
        const dobPart = `${String(dob.getDate()).padStart(2, '0')}${String(dob.getMonth() + 1).padStart(2, '0')}${dob.getFullYear()}`;
        password = `${namePart}${dobPart}`; // e.g., JOHN15081985
    } else {
        // If DOB is missing (legacy lawyers), we force them to update profile before downloading
        return res.status(400).json({ success: false, message: 'Please update your Date of Birth in your profile to securely download documents.' });
    }

    // 5. Decrypt and serve (if encrypted)
    if (document.encryptionIV && document.encryptionAuthTag) {
       const tmpPath = filePath + '.tmp.decrypted';
       await documentSecurityService.decryptFile(filePath, tmpPath, document.encryptionIV, document.encryptionAuthTag);
       
       // 4. Verify Integrity of decrypted file
       if (document.fileHash) {
         const currentHash = await documentSecurityService.generateFileHash(tmpPath);
         if (currentHash !== document.fileHash) {
           fs.unlinkSync(tmpPath);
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

       // Determine proper file extension from filePath
       let originalExt = '.pdf'; // default fallback
       const encMatch = document.filePath.match(/\.([a-zA-Z0-9]+)\.enc$/i);
       const plainMatch = document.filePath.match(/\.([a-zA-Z0-9]+)$/i);
       
       if (encMatch) {
           originalExt = '.' + encMatch[1].toLowerCase();
       } else if (plainMatch) {
           originalExt = '.' + plainMatch[1].toLowerCase();
       }

       let innerFileName = document.documentName;
       // Remove special characters from filename just to be safe for ZIP extraction
       innerFileName = innerFileName.replace(/[<>:"/\\|?*]+/g, ' ').trim();
       if (!innerFileName.toLowerCase().endsWith(originalExt)) {
           innerFileName += originalExt;
       }

       if (action === 'view') {
           res.download(tmpPath, innerFileName, (err) => {
               if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
           });
       } else {
           res.attachment(document.documentName + '.zip');
           
           const archive = archiver.create('zip-encrypted', {
               zlib: { level: 8 },
               encryptionMethod: 'zip20',
               password: password
           });

           archive.on('error', function(err) {
               console.error(err);
               if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
               if (!res.headersSent) res.status(500).send({error: err.message});
           });

           res.on('finish', () => {
               if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
           });

           archive.pipe(res);
           archive.file(tmpPath, { name: innerFileName });
           archive.finalize();
       }
    } else {
       // Not encrypted (legacy document)
       // Determine proper file extension from filePath
       let originalExt = '.pdf';
       const plainMatch = document.filePath.match(/\.([a-zA-Z0-9]+)$/i);
       if (plainMatch) {
           originalExt = '.' + plainMatch[1].toLowerCase();
       }

       let innerFileName = document.documentName;
       innerFileName = innerFileName.replace(/[<>:"/\\|?*]+/g, ' ').trim();
       if (!innerFileName.toLowerCase().endsWith(originalExt)) {
           innerFileName += originalExt;
       }

       if (action === 'view') {
           res.download(filePath, innerFileName);
       } else {
           res.attachment(innerFileName + '.zip');
           
           const archive = archiver.create('zip-encrypted', {
               zlib: { level: 8 },
               encryptionMethod: 'zip20',
               password: password
           });

           archive.on('error', function(err) {
               console.error(err);
               if (!res.headersSent) res.status(500).send({error: err.message});
           });

           archive.pipe(res);
           archive.file(filePath, { name: innerFileName });
           archive.finalize();
       }
    }

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error during secure download' });
  }
};
