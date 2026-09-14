const express = require('express');
const router = express.Router();
const calendarService = require('../services/calendarService');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'startDate and endDate are required' });
    }

    const events = await calendarService.getUserCalendarEvents(
      req.user.id, 
      req.user.role, 
      new Date(startDate), 
      new Date(endDate)
    );

    res.json({ success: true, data: events });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;
