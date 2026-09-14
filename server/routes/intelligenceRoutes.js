const express = require('express');
const routerInst = express.Router();
const intelligenceController = require('../controllers/intelligenceController');
const auth = require('../middleware/authMiddleware');

// @route   GET /api/intelligence/similar-cases/:legalMatterId
routerInst.get('/similar-cases/:legalMatterId', auth, intelligenceController.getSimilarCases);

// @route   POST /api/intelligence/ask-documents
routerInst.post('/ask-documents', auth, intelligenceController.askDocuments);

// @route   POST /api/intelligence/ask-court-order
routerInst.post('/ask-court-order', auth, intelligenceController.askCourtOrder);

// @route   GET /api/intelligence/dictionary
routerInst.get('/dictionary', auth, intelligenceController.searchDictionary);

// @route   POST /api/intelligence/compare-documents
routerInst.post('/compare-documents', auth, intelligenceController.compareDocuments);

module.exports = routerInst;
