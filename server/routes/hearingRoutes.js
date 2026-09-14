const express = require('express');
const router = express.Router();
const hearingService = require('../services/hearingService');
const HearingUpdate = require('../models/HearingUpdate');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.post('/', async (req, res) => {
  try {
    const hearing = await hearingService.createHearing(req.body, req.user.id, req.user.role);
    res.status(201).json({ success: true, data: hearing });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const hearing = await hearingService.updateHearing(req.params.id, req.body, req.user.id, req.user.role);
    res.json({ success: true, data: hearing });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/case/:caseId', async (req, res) => {
  try {
    const query = { legalMatterId: req.params.caseId };
    
    // If citizen, only show visible hearings
    if (req.user.role === 'citizen') {
      query.citizenVisibility = true;
    }
    
    const hearings = await HearingUpdate.find(query).sort({ date: 1 });
    res.json({ success: true, data: hearings });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;
