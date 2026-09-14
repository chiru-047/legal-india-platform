const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const documentUploadMiddleware = require('../middleware/documentUploadMiddleware');

// All document routes require authentication and citizen role
router.use(authMiddleware);
router.use(roleMiddleware('citizen'));

router.route('/')
  .get(documentController.getDocuments)
  .post(documentUploadMiddleware.single('documentFile'), documentController.uploadDocument);

router.route('/:id')
  .delete(documentController.deleteDocument);

router.post('/:id/versions', documentUploadMiddleware.single('documentFile'), documentController.uploadVersion);

router.get('/:id/download', documentController.downloadDocument);

module.exports = router;
