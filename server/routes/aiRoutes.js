const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const authMiddleware = require('../middleware/authMiddleware');
const documentUploadMiddleware = require('../middleware/documentUploadMiddleware');

// Protect all AI routes
router.use(authMiddleware);

router.post('/chat', aiController.chat);
router.get('/history', aiController.getHistory);
router.delete('/history', aiController.clearHistory);

// Reusing documentUploadMiddleware which already filters for PDF, JPG, PNG
// Note: PDF parser won't work on JPG/PNG, but we handle the error gracefully in the service
router.post('/explain-document', documentUploadMiddleware.single('documentFile'), aiController.explainDocument);
router.get('/saved-documents', aiController.getSavedDocuments);
router.delete('/saved-documents/:id', aiController.deleteSavedDocument);

module.exports = router;
