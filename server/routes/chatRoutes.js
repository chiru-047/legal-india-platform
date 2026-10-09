const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/:caseId', chatController.getMessages);
router.post('/:caseId', chatController.sendMessage);

module.exports = router;
