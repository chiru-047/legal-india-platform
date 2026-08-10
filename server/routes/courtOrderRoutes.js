const express = require('express');
const router = express.Router();
const courtOrderController = require('../controllers/courtOrderController');
const authMiddleware = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure Multer for PDF Uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = 'uploads/documents';
    if (!fs.existsSync(dir)){
        fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 15 * 1024 * 1024 } // 15MB
});

// Protect all routes
router.use(authMiddleware);

// Routes
router.post('/upload', upload.single('documentFile'), courtOrderController.uploadCourtOrder);
router.get('/', courtOrderController.getAllCourtOrders);
router.get('/:id', courtOrderController.getCourtOrder);
router.delete('/:id', courtOrderController.deleteCourtOrder);
router.get('/:id/download-summary', courtOrderController.downloadSummaryPDF);

module.exports = router;
