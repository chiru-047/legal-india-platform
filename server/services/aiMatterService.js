const Case = require('../models/Case');
const Document = require('../models/Document');
const pdfService = require('./pdfService');
const geminiService = require('./geminiService');
const path = require('path');
const fs = require('fs');

const { getMatterSummaryPrompt } = require('../prompts/matterSummary');
const { getEvidenceAnalysisPrompt } = require('../prompts/evidenceAnalysis');
const { getProcedureGuidePrompt } = require('../prompts/procedureGuide');
const { getQuestionSuggestionsPrompt } = require('../prompts/questionSuggestions');

/**
 * Gathers the case and extracts text from up to 3 of its most recent documents to feed into AI
 */
const getMatterContext = async (matterId, userId) => {
  const matter = await Case.findOne({ _id: matterId, citizenOwner: userId });
  if (!matter) throw new Error("Legal Matter not found or unauthorized.");

  const documents = await Document.find({ caseId: matterId }).sort({ createdAt: -1 }).limit(3);
  let documentsText = "No documents uploaded.";
  const inlinePdfParts = [];

  if (documents.length > 0) {
    documentsText = "";
    for (const doc of documents) {
      try {
        const absolutePath = path.join(__dirname, '..', doc.filePath);
        if (fs.existsSync(absolutePath)) {
          const ext = path.extname(absolutePath).toLowerCase();
          let mimeType = 'application/pdf';
          if (ext === '.jpg' || ext === '.jpeg') mimeType = 'image/jpeg';
          else if (ext === '.png') mimeType = 'image/png';
          else if (ext === '.webp') mimeType = 'image/webp';
          else if (ext === '.heic') mimeType = 'image/heic';
          else if (ext === '.heif') mimeType = 'image/heif';

          // Read file for visual OCR by Gemini
          const fileData = fs.readFileSync(absolutePath).toString("base64");
          inlinePdfParts.push({
            inlineData: {
              data: fileData,
              mimeType: mimeType
            }
          });
          
          // Try to extract text locally as a fallback if it's a PDF
          if (mimeType === 'application/pdf') {
             const text = await pdfService.extractTextFromPDF(absolutePath);
             documentsText += `\n--- Document: ${doc.documentName} ---\n${text.substring(0, 5000)}\n`;
          } else {
             documentsText += `\n--- Document: ${doc.documentName} (Image, passed to Gemini Vision) ---\n`;
          }
        }
      } catch (err) {
        documentsText += `\n--- Document: ${doc.documentName} (Error reading file) ---\n`;
      }
    }
  }

  return { matter, documentsText, inlinePdfParts };
};

exports.generateSummary = async (matterId, userId) => {
  const { matter, documentsText, inlinePdfParts } = await getMatterContext(matterId, userId);
  const prompt = getMatterSummaryPrompt(matter, documentsText);
  
  const response = await geminiService.generateRawContent(prompt, inlinePdfParts);
  
  // Update DB tracking fields
  matter.lastAiInteraction = new Date();
  matter.lastAiAnalysisDate = new Date();
  matter.lastAiSummary = response;
  await matter.save();

  return response;
};

exports.analyzeEvidence = async (matterId, userId) => {
  const { matter, documentsText, inlinePdfParts } = await getMatterContext(matterId, userId);
  const prompt = getEvidenceAnalysisPrompt(matter, documentsText);
  
  const response = await geminiService.generateRawContent(prompt, inlinePdfParts);
  
  matter.lastAiInteraction = new Date();
  await matter.save();

  return response;
};

exports.generateProcedureGuide = async (matterId, userId) => {
  const { matter, inlinePdfParts } = await getMatterContext(matterId, userId);
  const prompt = getProcedureGuidePrompt(matter);
  
  const response = await geminiService.generateRawContent(prompt, inlinePdfParts);
  
  matter.lastAiInteraction = new Date();
  await matter.save();

  return response;
};

exports.suggestQuestions = async (matterId, userId) => {
  const { matter, documentsText, inlinePdfParts } = await getMatterContext(matterId, userId);
  const prompt = getQuestionSuggestionsPrompt(matter, documentsText);
  
  const response = await geminiService.generateRawContent(prompt, inlinePdfParts);
  
  matter.lastAiInteraction = new Date();
  await matter.save();

  return response;
};

exports.getMatterContext = getMatterContext;
