const express = require('express');
const router = express.Router();
const lawyerController = require('../controllers/lawyerController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Public routes
router.get('/', lawyerController.getLawyers);
router.get('/search', lawyerController.getLawyers); // Alias for /
router.get('/filter', lawyerController.getLawyers); // Alias for /
router.get('/:id', lawyerController.getLawyerById);

// Protected routes (Lawyer only)
router.put('/profile', authMiddleware, roleMiddleware('lawyer'), lawyerController.updateLawyerProfile);
router.get('/availability', authMiddleware, roleMiddleware('lawyer'), lawyerController.getAvailability);
router.put('/availability', authMiddleware, roleMiddleware('lawyer'), lawyerController.setAvailability);

module.exports = router;
