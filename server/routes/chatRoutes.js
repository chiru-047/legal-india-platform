const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/contacts', chatController.getContacts);
router.get('/:caseId', chatController.getMessages);
router.post('/:caseId', chatController.sendMessage);
router.put('/:messageId', chatController.updateMessage);
router.delete('/:messageId', chatController.deleteMessage);
router.delete('/clear/:caseId', chatController.clearChat);

module.exports = router;
