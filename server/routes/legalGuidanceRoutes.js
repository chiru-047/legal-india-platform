const express = require('express');
const router = express.Router();
const legalGuidanceController = require('../controllers/legalGuidanceController');
const authMiddleware = require('../middleware/authMiddleware');

// Protect all routes
router.use(authMiddleware);

// Note: These routes are designed to be nested under /api/legal-matters
// so the full path will be /api/legal-matters/:id/guidance/...
// We will mount this in a specific way in app.js or aiMatterRoutes.js

router.post('/:id/readiness', legalGuidanceController.getReadiness);
router.post('/:id/evidence-check', legalGuidanceController.getEvidenceCheck);
router.post('/:id/roadmap', legalGuidanceController.getRoadmap);
router.post('/:id/health-score', legalGuidanceController.getHealthScore);
router.get('/:id/recommended-lawyers', legalGuidanceController.getRecommendedLawyers);

module.exports = router;
