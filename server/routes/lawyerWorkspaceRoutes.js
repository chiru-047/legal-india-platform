const express = require('express');
const router = express.Router();
const lawyerWorkspaceController = require('../controllers/lawyerWorkspaceController');
const authMiddleware = require('../middleware/authMiddleware');

// Protect all routes
router.use(authMiddleware);

// 1. Dashboard
router.get('/dashboard', lawyerWorkspaceController.getDashboard);

// 2. Client Management
router.get('/clients', lawyerWorkspaceController.getClients);
router.get('/clients/:id', lawyerWorkspaceController.getClientDetails);

// 3. Assigned Matters
router.get('/legal-matters', lawyerWorkspaceController.getAssignedMatters);

// 4. Notes
router.get('/legal-matters/:id/notes', lawyerWorkspaceController.getNotes);
router.post('/legal-matters/:id/notes', lawyerWorkspaceController.createNote);
router.delete('/legal-matters/:id/notes/:noteId', lawyerWorkspaceController.deleteNote);

// 5. Hearing Updates
router.get('/legal-matters/:id/hearing-updates', lawyerWorkspaceController.getHearingUpdates);
router.post('/legal-matters/:id/hearing-updates', lawyerWorkspaceController.createHearingUpdate);

// 6. Profile
router.put('/profile', lawyerWorkspaceController.updateProfile);

// 7. Workflow / Management
router.get('/workload', lawyerWorkspaceController.getWorkload);
router.route('/availability')
  .get(lawyerWorkspaceController.getAvailability)
  .post(lawyerWorkspaceController.setAvailability);

module.exports = router;
