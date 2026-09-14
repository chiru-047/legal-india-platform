const express = require('express');
const router = express.Router();
const documentRequestController = require('../controllers/documentRequestController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.post('/', documentRequestController.createRequest);
router.get('/case/:caseId', documentRequestController.getRequestsByCase);
router.get('/my-requests', documentRequestController.getMyRequests);
router.put('/:id', documentRequestController.updateRequest);
router.delete('/:id', documentRequestController.deleteRequest);

module.exports = router;
