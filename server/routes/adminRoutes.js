const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// All routes here are protected by admin role
router.use(authMiddleware);
router.use(roleMiddleware(['admin'])); // Assuming admin role is created or we check for it

router.get('/dashboard', adminController.getDashboardStats);

router.get('/lawyers', adminController.getLawyers);
router.put('/lawyers/:id/verify', adminController.updateLawyerStatus); // pass status in body

router.get('/reviews', adminController.getReviews);
router.put('/reviews/:id/moderate', adminController.moderateReview);
router.delete('/reviews/:id', adminController.deleteReviewAdmin);

module.exports = router;
