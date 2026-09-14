const similarityService = require('../services/similarityService');
const Case = require('../models/Case');
const Document = require('../models/Document');
const CourtOrder = require('../models/CourtOrder');
const geminiService = require('../services/geminiService');
const path = require('path');

const getMimeType = (filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.heic') return 'image/heic';
  if (ext === '.heif') return 'image/heif';
  return 'application/pdf';
};

// @route   GET /api/intelligence/similar-cases/:legalMatterId
// @desc    Find similar real-world cases based on a legal matter's description
// @access  Private
exports.getSimilarCases = async (req, res) => {
  try {
    const { legalMatterId } = req.params;

    // Fetch the legal matter to get its description
    const matter = await Case.findById(legalMatterId);
    if (!matter) {
      return res.status(404).json({ message: 'Legal Matter not found' });
    }

    // Authorization check
    if (
      matter.citizenOwner.toString() !== req.user.id && 
      (!matter.assignedLawyer || matter.assignedLawyer.toString() !== req.user.id)
    ) {
      return res.status(403).json({ message: 'Not authorized to access this matter' });
    }

    const queryText = `${matter.title} ${matter.description} ${matter.caseType}`;
    
    // Find similar cases using NLP service
    const similarCases = await similarityService.findSimilarCases(queryText, 5);

    res.json({
      success: true,
      data: similarCases
    });
  } catch (error) {
    console.error('Similar Cases Error:', error.message);
    res.status(500).json({ message: 'Failed to search similar cases' });
  }
};

// @route   POST /api/intelligence/ask-documents
// @desc    Ask a question based on multiple selected documents
// @access  Private
exports.askDocuments = async (req, res) => {
  try {
    const { documentIds, question } = req.body;
    
    if (!documentIds || !Array.isArray(documentIds) || documentIds.length === 0) {
      return res.status(400).json({ message: 'Please select at least one document' });
    }
    
    if (!question) {
      return res.status(400).json({ message: 'Please provide a question' });
    }

    // Fetch documents and strictly verify ownership
    const documents = await Document.find({ _id: { $in: documentIds } });
    
    if (documents.length === 0) {
      return res.status(404).json({ message: 'No documents found' });
    }

    const fs = require('fs');
    const path = require('path');
    const geminiService = require('../services/geminiService');

    let inlineParts = [];
    let sourcesList = [];

    for (const doc of documents) {
      if (doc.citizenOwner.toString() !== req.user.id) {
        return res.status(403).json({ message: 'Unauthorized access to one or more documents' });
      }

      const filePath = path.join(__dirname, '..', doc.filePath);
      if (fs.existsSync(filePath)) {
        const fileData = fs.readFileSync(filePath).toString("base64");
        inlineParts.push({
          inlineData: {
            data: fileData,
            mimeType: getMimeType(filePath)
          }
        });
        sourcesList.push(doc.documentName);
      }
    }

    if (inlineParts.length === 0) {
      return res.status(400).json({ message: 'Unable to read the selected documents from storage' });
    }

    const prompt = `
You are the Legal India Document Intelligence Assistant. 
You have been provided with ${inlineParts.length} legal document(s).
Please answer the following user question based strictly on the provided documents.

CRITICAL RULES:
1. ONLY use information found in these documents.
2. If the answer is not in the documents, explicitly state: "The provided documents do not contain information to answer this."
3. DO NOT invent facts, dates, or amounts.
4. Your response MUST be valid JSON matching this exact structure, with no markdown code blocks outside of the JSON string, literally just the raw JSON:
{
  "answer": "Your detailed answer in plain text/markdown",
  "sources": ["List of document names or specific references where you found the answer"]
}

USER QUESTION: ${question}
    `;

    const rawResponse = await geminiService.generateRawContent(prompt, inlineParts);
    
    let structuredResponse;
    try {
      // Strip markdown code blocks if gemini returned them
      const cleanJson = rawResponse.replace(/```json/g, '').replace(/```/g, '').trim();
      structuredResponse = JSON.parse(cleanJson);
      
      // Fallback if AI didn't provide sources
      if (!structuredResponse.sources || structuredResponse.sources.length === 0) {
        structuredResponse.sources = sourcesList;
      }
    } catch (parseError) {
      // Fallback if parsing fails
      structuredResponse = {
        answer: rawResponse,
        sources: sourcesList
      };
    }

    res.json({
      success: true,
      data: structuredResponse
    });
  } catch (error) {
    console.error('Ask Documents Error:', error.message);
    if (error.kind === 'ObjectId') return res.status(400).json({ message: 'Invalid document ID' });
    res.status(500).json({ message: 'Failed to analyze documents' });
  }
};

// @route   POST /api/intelligence/ask-court-order
// @desc    Ask a question based on a specific court order
// @access  Private
exports.askCourtOrder = async (req, res) => {
  try {
    const { courtOrderId, question } = req.body;
    
    if (!courtOrderId || !question) {
      return res.status(400).json({ message: 'Court order ID and question are required' });
    }

    const courtOrder = await CourtOrder.findById(courtOrderId);
    
    if (!courtOrder) {
      return res.status(404).json({ message: 'Court order not found' });
    }

    if (courtOrder.citizenOwner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized access to this court order' });
    }

    const fs = require('fs');
    const path = require('path');
    const geminiService = require('../services/geminiService');

    const filePath = path.join(__dirname, '..', courtOrder.storedFilePath);
    if (!fs.existsSync(filePath)) {
      return res.status(400).json({ message: 'Unable to read the court order from storage' });
    }

    const fileData = fs.readFileSync(filePath).toString("base64");
    const inlineParts = [{
      inlineData: {
        data: fileData,
        mimeType: getMimeType(filePath)
      }
    }];

    const prompt = `
You are the Legal India Court Order Intelligence Assistant. 
Please answer the following user question based strictly on the provided court order document.

CRITICAL RULES:
1. ONLY use information found in this court order.
2. If the answer is not in the document, explicitly state: "The provided court order does not contain information to answer this."
3. DO NOT invent facts, dates, or amounts.
4. Keep the answer concise.

USER QUESTION: ${question}
    `;

    const rawResponse = await geminiService.generateRawContent(prompt, inlineParts);

    res.json({
      success: true,
      data: {
        answer: rawResponse,
        source: courtOrder.originalFileName
      }
    });
  } catch (error) {
    console.error('Ask Court Order Error:', error.message);
    if (error.kind === 'ObjectId') return res.status(400).json({ message: 'Invalid court order ID' });
    res.status(500).json({ message: 'Failed to analyze court order' });
  }
};

// @route   GET /api/intelligence/dictionary
// @desc    Search legal dictionary for a term
// @access  Private
exports.searchDictionary = async (req, res) => {
  try {
    const { term } = req.query;
    
    const fs = require('fs');
    const path = require('path');
    const datasetPath = path.join(__dirname, '..', 'data', 'legal_dictionary.json');
    
    if (!fs.existsSync(datasetPath)) {
      return res.status(404).json({ message: 'Dictionary data not found' });
    }
    
    const dictionary = JSON.parse(fs.readFileSync(datasetPath, 'utf8'));
    
    if (!term) {
      return res.json({ success: true, data: dictionary });
    }
    
    const searchTerm = term.toLowerCase();
    
    // Simple substring or fuzzy search
    const results = dictionary.filter(item => 
      item.term.toLowerCase().includes(searchTerm) || 
      item.definition.toLowerCase().includes(searchTerm) ||
      (item.synonyms && item.synonyms.some(s => s.toLowerCase().includes(searchTerm)))
    );
    
    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    console.error('Dictionary Search Error:', error.message);
    res.status(500).json({ message: 'Failed to search dictionary' });
  }
};

// @route   POST /api/intelligence/compare-documents
// @desc    Compare multiple documents and extract differences/commonalities
// @access  Private
exports.compareDocuments = async (req, res) => {
  try {
    const { documentIds } = req.body;
    
    if (!documentIds || !Array.isArray(documentIds) || documentIds.length < 2) {
      return res.status(400).json({ message: 'Please select at least two documents to compare' });
    }

    const documents = await Document.find({ _id: { $in: documentIds } });
    
    if (documents.length < 2) {
      return res.status(404).json({ message: 'Could not find enough documents to compare' });
    }

    const fs = require('fs');
    const path = require('path');
    const geminiService = require('../services/geminiService');

    let inlineParts = [];
    let docNames = [];

    for (const doc of documents) {
      if (doc.citizenOwner.toString() !== req.user.id) {
        return res.status(403).json({ message: 'Unauthorized access to one or more documents' });
      }

      const filePath = path.join(__dirname, '..', doc.filePath);
      if (fs.existsSync(filePath)) {
        const fileData = fs.readFileSync(filePath).toString("base64");
        inlineParts.push({
          inlineData: {
            data: fileData,
            mimeType: getMimeType(filePath)
          }
        });
        docNames.push(doc.documentName);
      }
    }

    if (inlineParts.length < 2) {
      return res.status(400).json({ message: 'Unable to read enough documents from storage for comparison' });
    }

    const prompt = `
You are the Legal India Document Comparison Engine.
I am providing you with ${inlineParts.length} documents: ${docNames.join(', ')}.

Please compare these documents and provide your response in valid JSON matching this exact structure:
{
  "summary": "Brief 2-3 sentence overview of what these documents are and how they relate.",
  "commonalities": ["Point 1", "Point 2"],
  "differences": ["Difference 1", "Difference 2"],
  "keyDates": ["Date 1: context", "Date 2: context"]
}

CRITICAL: DO NOT return markdown, only the raw JSON. DO NOT invent facts.
    `;

    const rawResponse = await geminiService.generateRawContent(prompt, inlineParts);
    
    let structuredResponse;
    try {
      const cleanJson = rawResponse.replace(/```json/g, '').replace(/```/g, '').trim();
      structuredResponse = JSON.parse(cleanJson);
    } catch (parseError) {
      structuredResponse = {
        summary: "Failed to parse AI response into structured format. Raw output below.",
        commonalities: [rawResponse],
        differences: [],
        keyDates: []
      };
    }

    res.json({
      success: true,
      data: structuredResponse
    });
  } catch (error) {
    console.error('Compare Documents Error:', error.message);
    res.status(500).json({ message: 'Failed to compare documents' });
  }
};
