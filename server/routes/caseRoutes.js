const express = require('express');
const router = express.Router();
const caseController = require('../controllers/caseController');
const authMiddleware = require('../middleware/authMiddleware');

// All case routes require authentication
router.use(authMiddleware);

router.route('/')
  .get(caseController.getCases)
  .post(caseController.createCase);

router.route('/:id')
  .get(caseController.getCaseById)
  .put(caseController.updateCase)
  .delete(caseController.deleteCase);

// Workflow endpoints (Feature Group 2, 1)
router.patch('/:id/status', caseController.updateCaseStatus);
router.get('/:id/activities', caseController.getCaseActivities);

// Checklist endpoints (Feature Group 6)
router.route('/:id/checklist')
  .get(caseController.getChecklist)
  .post(caseController.addChecklistItem);
router.route('/:id/checklist/:itemId')
  .put(caseController.updateChecklistItem)
  .delete(caseController.deleteChecklistItem);

// Export endpoint (Feature Group 12)
router.get('/:id/export', caseController.exportCaseFile);

module.exports = router;
