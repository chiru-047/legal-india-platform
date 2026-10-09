const express = require('express');
const router = express.Router();
const secureDocumentController = require('../controllers/secureDocumentController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.use(authMiddleware);

// Citizen routes
router.post('/:id/share', roleMiddleware('citizen'), secureDocumentController.shareDocument);
router.delete('/:id/share/:lawyerId', roleMiddleware('citizen'), secureDocumentController.revokeShare);
router.get('/:id/shares', roleMiddleware('citizen'), secureDocumentController.getShares);
router.get('/:id/audit', roleMiddleware('citizen'), secureDocumentController.getAuditLog);

// Lawyer routes
router.get('/shared-with-me', roleMiddleware('lawyer'), secureDocumentController.getAllSharedDocumentsForLawyer);
router.get('/matter/:matterId', roleMiddleware('lawyer'), secureDocumentController.getSharedDocumentsForLawyer);
router.get('/:id/secure-download', roleMiddleware('lawyer'), secureDocumentController.secureDownload);

module.exports = router;
