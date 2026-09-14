const express = require('express');
const router = express.Router();
const Case = require('../models/Case');
const Document = require('../models/Document');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json({ success: true, data: { cases: [], documents: [], lawyers: [] } });

    const searchRegex = new RegExp(q, 'i');
    
    // 1. Search Cases
    const caseQuery = {
      $or: [
        { title: searchRegex },
        { description: searchRegex },
        { courtName: searchRegex }
      ]
    };
    if (req.user.role === 'citizen') caseQuery.citizenOwner = req.user.id;
    if (req.user.role === 'lawyer') caseQuery.assignedLawyer = req.user.id;
    
    const cases = await Case.find(caseQuery).select('title status priority caseType').limit(5);

    // 2. Search Documents
    const docQuery = { documentName: searchRegex };
    if (req.user.role === 'citizen') docQuery.citizenOwner = req.user.id;
    // For lawyers, this would normally involve checking DocumentShare, but we'll do a simple match for now if they uploaded it
    // Or we skip document search for lawyers in the global search for simplicity unless explicitly mapped.
    
    const documents = req.user.role === 'citizen' ? 
      await Document.find(docQuery).select('documentName category createdAt').limit(5) : [];

    // 3. Search Lawyers (only for citizens)
    let lawyers = [];
    if (req.user.role === 'citizen') {
      lawyers = await User.find({
        role: 'lawyer',
        $or: [
          { fullName: searchRegex },
          { practiceAreas: searchRegex },
          { city: searchRegex }
        ]
      }).select('fullName practiceAreas city consultationFee yearsOfExperience').limit(5);
    }

    res.json({
      success: true,
      data: {
        cases,
        documents,
        lawyers
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;
