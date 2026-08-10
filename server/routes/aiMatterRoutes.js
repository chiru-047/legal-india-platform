const express = require('express');
const router = express.Router();
const aiMatterController = require('../controllers/aiMatterController');
const authMiddleware = require('../middleware/authMiddleware');

// Protect all AI Matter routes
router.use(authMiddleware);

router.post('/:id/summary', aiMatterController.generateSummary);
router.post('/:id/evidence-analysis', aiMatterController.analyzeEvidence);
router.post('/:id/procedure-guide', aiMatterController.generateProcedureGuide);
router.post('/:id/question-suggestions', aiMatterController.suggestQuestions);

// Pass matterId to courtOrderController to get all orders for this matter
const courtOrderController = require('../controllers/courtOrderController');
router.get('/:matterId/court-orders', courtOrderController.getMatterCourtOrders);

module.exports = router;
