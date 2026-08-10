const CourtOrder = require('../models/CourtOrder');
const courtOrderAIService = require('../services/courtOrderAIService');
const pdfGeneratorService = require('../services/pdfGeneratorService');
const fs = require('fs');

exports.uploadCourtOrder = async (req, res) => {
  try {
    const { legalMatterId } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    if (req.file.mimetype !== 'application/pdf') {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'Only PDF files are supported' });
    }
    
    if (req.file.size > 15 * 1024 * 1024) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'File exceeds 15MB limit' });
    }

    const courtOrder = await courtOrderAIService.processUploadedOrder(legalMatterId, req.user.id, req.file);
    
    res.status(201).json({ success: true, data: courtOrder });
  } catch (error) {
    console.error('Court Order Upload Error:', error);
    res.status(500).json({ message: error.message || 'Failed to process court order' });
  }
};

exports.getMatterCourtOrders = async (req, res) => {
  try {
    const orders = await CourtOrder.find({ 
      legalMatterId: req.params.matterId,
      citizenOwner: req.user.id
    }).sort({ createdAt: -1 });
    
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getAllCourtOrders = async (req, res) => {
  try {
    const orders = await CourtOrder.find({ 
      citizenOwner: req.user.id
    }).sort({ createdAt: -1 });
    
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getCourtOrder = async (req, res) => {
  try {
    const order = await CourtOrder.findOne({ 
      _id: req.params.id, 
      citizenOwner: req.user.id 
    });
    
    if (!order) {
      return res.status(404).json({ message: 'Court Order not found' });
    }
    
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.deleteCourtOrder = async (req, res) => {
  try {
    const order = await CourtOrder.findOneAndDelete({ 
      _id: req.params.id, 
      citizenOwner: req.user.id 
    });
    
    if (!order) {
      return res.status(404).json({ message: 'Court Order not found' });
    }
    
    // Optionally delete from filesystem here if stored locally
    // fs.unlinkSync(path.join(__dirname, '..', order.storedFilePath));

    res.json({ success: true, message: 'Court Order deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.downloadSummaryPDF = async (req, res) => {
  try {
    const order = await CourtOrder.findOne({ 
      _id: req.params.id, 
      citizenOwner: req.user.id 
    });
    
    if (!order) {
      return res.status(404).json({ message: 'Court Order not found' });
    }
    
    pdfGeneratorService.generateCitizenSummaryPDF(order, res);
    
  } catch (error) {
    console.error("PDF Gen Error:", error);
    if (!res.headersSent) {
      res.status(500).json({ message: 'Failed to generate PDF summary' });
    }
  }
};
