const Case = require('../models/Case');
const Document = require('../models/Document');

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

    let query = { citizenOwner: req.user.id };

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

    if (caseItem.citizenOwner.toString() !== req.user.id) {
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

    if (caseItem.citizenOwner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this case' });
    }

    // Only allow updating specific fields
    const { title, description, caseType, priority, status, filingDate, hearingDate, courtName, city, assignedLawyer, notes } = req.body;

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

    caseItem = await caseItem.save();
    res.json({ success: true, data: caseItem });
  } catch (error) {
    console.error(error.message);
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

    // Also delete associated documents
    await Document.deleteMany({ caseId: req.params.id });

    // Use deleteOne() instead of remove() for newer mongoose versions
    await Case.deleteOne({ _id: req.params.id });

    res.json({ success: true, message: 'Case and associated documents removed' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};
