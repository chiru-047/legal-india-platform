const DocumentRequest = require('../models/DocumentRequest');
const Case = require('../models/Case');
const notificationService = require('../services/notificationService');
const caseHealthService = require('../services/caseHealthService');

exports.createRequest = async (req, res) => {
  try {
    const { caseId, recipientId, documentType, reason, priority, dueDate } = req.body;

    const legalCase = await Case.findById(caseId);
    if (!legalCase) return res.status(404).json({ success: false, message: 'Case not found' });

    // Validate authorization (user must be owner or assigned lawyer)
    if (legalCase.citizenOwner.toString() !== req.user.id && (!legalCase.assignedLawyer || legalCase.assignedLawyer.toString() !== req.user.id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to create document requests for this case' });
    }

    const docReq = await DocumentRequest.create({
      caseId,
      requesterId: req.user.id,
      recipientId,
      documentType,
      reason,
      priority,
      dueDate
    });

    // Notify assigned user if it's someone else
    if (recipientId && recipientId !== req.user.id) {
      await notificationService.createNotification({
        userId: recipientId,
        title: 'Document Requested',
        message: `A new document has been requested: ${documentType}`,
        type: 'DOCUMENT_REQUESTED',
        relatedId: docReq._id,
        link: `/citizen/cases/${caseId}` 
      });
    }

    await caseHealthService.calculateCaseHealth(caseId);

    res.status(201).json({ success: true, data: docReq });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error creating document request' });
  }
};

exports.getRequestsByCase = async (req, res) => {
  try {
    const requests = await DocumentRequest.find({ caseId: req.params.caseId })
      .populate('requesterId', 'fullName email')
      .populate('recipientId', 'fullName email')
      .populate('linkedDocumentId', 'documentName fileUrl')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: requests });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.getMyRequests = async (req, res) => {
  try {
    const requests = await DocumentRequest.find({ recipientId: req.user.id })
      .populate('caseId', 'title status')
      .populate('requesterId', 'fullName')
      .sort({ dueDate: 1 });
    res.status(200).json({ success: true, data: requests });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.updateRequest = async (req, res) => {
  try {
    const { status, documentType, reason, priority, dueDate, linkedDocumentId } = req.body;
    let docReq = await DocumentRequest.findById(req.params.id);

    if (!docReq) return res.status(404).json({ success: false, message: 'Document request not found' });

    // Ensure authorized
    const legalCase = await Case.findById(docReq.caseId);
    if (legalCase.citizenOwner.toString() !== req.user.id && (!legalCase.assignedLawyer || legalCase.assignedLawyer.toString() !== req.user.id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this document request' });
    }

    const previousStatus = docReq.status;

    if (documentType) docReq.documentType = documentType;
    if (reason !== undefined) docReq.reason = reason;
    if (priority) docReq.priority = priority;
    if (dueDate) docReq.dueDate = dueDate;
    if (linkedDocumentId) docReq.linkedDocumentId = linkedDocumentId;
    if (status) {
      docReq.status = status;
    }

    await docReq.save();
    
    if (status && status !== previousStatus) {
      await caseHealthService.calculateCaseHealth(docReq.caseId);
    }

    res.status(200).json({ success: true, data: docReq });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.deleteRequest = async (req, res) => {
  try {
    const docReq = await DocumentRequest.findById(req.params.id);
    if (!docReq) return res.status(404).json({ success: false, message: 'Document Request not found' });

    // Only requester or owner can delete
    const legalCase = await Case.findById(docReq.caseId);
    if (docReq.requesterId.toString() !== req.user.id && legalCase.citizenOwner.toString() !== req.user.id && legalCase.assignedLawyer?.toString() !== req.user.id) {
       return res.status(403).json({ success: false, message: 'Not authorized to delete' });
    }

    await docReq.remove();
    await caseHealthService.calculateCaseHealth(docReq.caseId);

    res.status(200).json({ success: true, message: 'Document Request deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
