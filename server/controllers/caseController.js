const Case = require('../models/Case');
const Document = require('../models/Document');
const caseWorkflowService = require('../services/caseWorkflowService');
const caseExportService = require('../services/caseExportService');
const AuditLog = require('../models/AuditLog');
const CaseChecklistItem = require('../models/CaseChecklistItem');

// @route   GET /api/cases
// @desc    Get all cases for the logged-in citizen
// @access  Private (Citizen)
exports.getCases = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search, 
      status, 
      caseType, 
      priority,
      sort
    } = req.query;

    let query = {};
    if (req.user.role === 'lawyer') {
      query.assignedLawyer = req.user.id;
    } else {
      query.citizenOwner = req.user.id;
    }

    // Apply filters
    if (status) query.status = status;
    if (caseType) query.caseType = caseType;
    if (priority) query.priority = priority;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { courtName: { $regex: search, $options: 'i' } }
      ];
    }

    // Determine Sorting
    let sortOption = { createdAt: -1 };
    if (sort === 'oldest') sortOption = { createdAt: 1 };
    if (sort === 'hearing_asc') sortOption = { hearingDate: 1 };
    if (sort === 'hearing_desc') sortOption = { hearingDate: -1 };

    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);
    const startIndex = (pageNumber - 1) * limitNumber;
    const total = await Case.countDocuments(query);

    const cases = await Case.find(query)
      .populate('assignedLawyer', 'fullName email phone')
      .sort(sortOption)
      .skip(startIndex)
      .limit(limitNumber);

    res.json({
      success: true,
      count: cases.length,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber),
      data: cases
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};

// @route   GET /api/cases/:id
// @desc    Get single case by ID
// @access  Private (Citizen owner only)
exports.getCaseById = async (req, res) => {
  try {
    const caseItem = await Case.findById(req.params.id)
      .populate('assignedLawyer', 'fullName email phone');
      
    if (!caseItem) {
      return res.status(404).json({ message: 'Case not found' });
    }

    if (req.user.role === 'citizen' && caseItem.citizenOwner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to view this case' });
    }
    if (req.user.role === 'lawyer' && (!caseItem.assignedLawyer || caseItem.assignedLawyer._id.toString() !== req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to view this case' });
    }

    res.json({ success: true, data: caseItem });
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') return res.status(404).json({ message: 'Case not found' });
    res.status(500).send('Server Error');
  }
};

// @route   POST /api/cases
// @desc    Create a new case
// @access  Private (Citizen)
exports.createCase = async (req, res) => {
  try {
    const { title, description, caseType, priority, city, courtName, assignedLawyer, notes } = req.body;

    const newCase = new Case({
      title,
      description,
      caseType,
      priority: priority || 'Medium',
      city,
      courtName,
      citizenOwner: req.user.id,
      notes,
      status: 'Draft'
    });

    if (assignedLawyer) {
      newCase.assignedLawyer = assignedLawyer;
    }

    const caseItem = await newCase.save();
    res.status(201).json({ success: true, data: caseItem });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};

// @route   PUT /api/cases/:id
// @desc    Update case
// @access  Private (Citizen owner only)
exports.updateCase = async (req, res) => {
  try {
    let caseItem = await Case.findById(req.params.id);

    if (!caseItem) {
      return res.status(404).json({ message: 'Case not found' });
    }

    if (req.user.role === 'citizen' && caseItem.citizenOwner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this case' });
    }
    if (req.user.role === 'lawyer' && (!caseItem.assignedLawyer || caseItem.assignedLawyer.toString() !== req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to update this case' });
    }

    // Only allow updating specific fields
    const { title, description, caseType, priority, filingDate, hearingDate, courtName, city, assignedLawyer, notes, deadlines, status } = req.body;

    // Feature 6: Case Closure Workflow Validation
    if (status === 'Closed' && caseItem.status !== 'Closed') {
      const Task = require('../models/Task');
      const DocumentRequest = require('../models/DocumentRequest');
      
      const incompleteTasks = await Task.countDocuments({ caseId: caseItem._id, status: { $ne: 'COMPLETED' } });
      if (incompleteTasks > 0) {
        return res.status(400).json({ message: 'Cannot close case: there are incomplete tasks.' });
      }

      const pendingRequests = await DocumentRequest.countDocuments({ caseId: caseItem._id, status: { $in: ['PENDING', 'OVERDUE'] } });
      if (pendingRequests > 0) {
        return res.status(400).json({ message: 'Cannot close case: there are pending document requests.' });
      }
    }

    if (title) caseItem.title = title;
    if (description) caseItem.description = description;
    if (caseType) caseItem.caseType = caseType;
    if (priority) caseItem.priority = priority;
    if (status) caseItem.status = status;
    if (filingDate) caseItem.filingDate = filingDate;
    if (hearingDate) caseItem.hearingDate = hearingDate;
    if (courtName) caseItem.courtName = courtName;
    if (city) caseItem.city = city;
    if (assignedLawyer) caseItem.assignedLawyer = assignedLawyer;
    if (notes) caseItem.notes = notes;
    if (deadlines) caseItem.deadlines = deadlines;

    caseItem = await caseItem.save();
    res.json({ success: true, data: caseItem });
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') return res.status(404).json({ message: 'Case not found' });
    res.status(500).send('Server Error');
  }
};

// @route   DELETE /api/cases/:id
// @desc    Delete case and its documents
// @access  Private (Citizen owner only)
exports.deleteCase = async (req, res) => {
  try {
    const caseItem = await Case.findById(req.params.id);

    if (!caseItem) {
      return res.status(404).json({ message: 'Case not found' });
    }

    if (caseItem.citizenOwner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this case' });
    }

    // Also delete associated documents and their files
    const fs = require('fs');
    const path = require('path');
    
    const documentsToDelete = await Document.find({ caseId: req.params.id });
    for (const doc of documentsToDelete) {
      const filePath = path.join(__dirname, '..', doc.filePath);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    await Document.deleteMany({ caseId: req.params.id });

    const CourtOrder = require('../models/CourtOrder');
    const courtOrdersToDelete = await CourtOrder.find({ legalMatterId: req.params.id });
    for (const order of courtOrdersToDelete) {
      const filePath = path.join(__dirname, '..', order.storedFilePath);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    await CourtOrder.deleteMany({ legalMatterId: req.params.id });

    // Use deleteOne() instead of remove() for newer mongoose versions
    await Case.deleteOne({ _id: req.params.id });

    res.json({ success: true, message: 'Case and associated documents removed' });
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') return res.status(404).json({ message: 'Case not found' });
    res.status(500).send('Server Error');
  }
};



exports.updateCaseStatus = async (req, res) => {
    try {
        const { status, details } = req.body;
        const caseItem = await caseWorkflowService.transitionStatus(req.params.id, status, req.user.id, req.user.role, details);
        res.json({ success: true, data: caseItem });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.getCaseActivities = async (req, res) => {
    try {
        const activities = await AuditLog.find({ legalMatterId: req.params.id })
            .populate('userId', 'fullName')
            .sort({ createdAt: -1 });
        res.json({ success: true, data: activities });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getChecklist = async (req, res) => {
    try {
        const checklist = await CaseChecklistItem.find({ legalMatterId: req.params.id });
        res.json({ success: true, data: checklist });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.addChecklistItem = async (req, res) => {
    try {
        const { title } = req.body;
        const item = await CaseChecklistItem.create({
            legalMatterId: req.params.id,
            title
        });
        // Log activity
        await caseWorkflowService.logActivity(req.params.id, req.user.id, req.user.role, 'CHECKLIST_UPDATED', `Added checklist item: ${title}`);
        await caseWorkflowService.recalculatePriority(req.params.id);
        res.status(201).json({ success: true, data: item });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.updateChecklistItem = async (req, res) => {
    try {
        const { isCompleted, linkedDocumentId } = req.body;
        const item = await CaseChecklistItem.findByIdAndUpdate(
            req.params.itemId,
            { isCompleted, linkedDocumentId },
            { new: true }
        );
        if (!item) return res.status(404).json({ message: 'Item not found' });
        
        await caseWorkflowService.logActivity(req.params.id, req.user.id, req.user.role, 'CHECKLIST_UPDATED', `Updated checklist item: ${item.title}`);
        await caseWorkflowService.recalculatePriority(req.params.id);
        res.json({ success: true, data: item });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.deleteChecklistItem = async (req, res) => {
    try {
        const item = await CaseChecklistItem.findByIdAndDelete(req.params.itemId);
        if (item) {
            await caseWorkflowService.logActivity(req.params.id, req.user.id, req.user.role, 'CHECKLIST_UPDATED', `Removed checklist item: ${item.title}`);
            await caseWorkflowService.recalculatePriority(req.params.id);
        }
        res.json({ success: true, message: 'Item removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.exportCaseFile = async (req, res) => {
    try {
        await caseExportService.generateCaseExportPDF(req.params.id, req.user.id, req.user.role, res);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
