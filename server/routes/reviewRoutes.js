const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Public route to get lawyer reviews
router.get('/lawyer/:id', reviewController.getLawyerReviews);

// Protected routes (Citizen)
router.post('/', authMiddleware, roleMiddleware(['citizen']), reviewController.createReview);
router.put('/:id', authMiddleware, roleMiddleware(['citizen']), reviewController.updateReview);
router.delete('/:id', authMiddleware, roleMiddleware(['citizen']), reviewController.deleteReview);

module.exports = router;
