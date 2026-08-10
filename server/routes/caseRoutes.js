const express = require('express');
const router = express.Router();
const caseController = require('../controllers/caseController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// All case routes require authentication and citizen role (for this phase)
router.use(authMiddleware);
router.use(roleMiddleware('citizen'));

router.route('/')
  .get(caseController.getCases)
  .post(caseController.createCase);

router.route('/:id')
  .get(caseController.getCaseById)
  .put(caseController.updateCase)
  .delete(caseController.deleteCase);

module.exports = router;
