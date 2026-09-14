const geminiService = require('./geminiService');
const pdfService = require('./pdfService');
const Case = require('../models/Case');
const CourtOrder = require('../models/CourtOrder');
const fs = require('fs');

const { getCourtOrderSummaryPrompt } = require('../prompts/courtOrderSummary');
const { getCourtTerminologyPrompt } = require('../prompts/courtTerminology');
const { getCourtProcedurePrompt } = require('../prompts/courtProcedure');
const { getLawyerQuestionsPrompt } = require('../prompts/lawyerQuestions');

/**
 * Strips markdown formatting (like ```json ... ```) from Gemini's output
 */
const cleanJsonResponse = (rawResponse) => {
  let cleaned = rawResponse.replace(/```json/gi, '').replace(/```/g, '').trim();
  
  // Aggressively find the JSON block if there's conversational text
  const firstBrace = cleaned.indexOf('{');
  const firstBracket = cleaned.indexOf('[');
  
  let startIdx = -1;
  let endIdx = -1;
  let isObject = false;

  if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
    startIdx = firstBrace;
    endIdx = cleaned.lastIndexOf('}');
    isObject = true;
  } else if (firstBracket !== -1) {
    startIdx = firstBracket;
    endIdx = cleaned.lastIndexOf(']');
  }

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
      cleaned = cleaned.substring(startIdx, endIdx + 1);
  }

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    console.error("RAW RESPONSE WAS:", rawResponse);
    console.error("CLEANED RESPONSE WAS:", cleaned);
    console.error("Failed to parse AI JSON response:", cleaned);
    // return a fallback dummy object to prevent the entire upload from failing
    return {
      hearingSummary: "AI could not process this document correctly.",
      whatHappened: [],
      courtDirections: [],
      terminology: [],
      questions: [],
      importantDates: [],
      nextSteps: "Please review the document manually."
    };
  }
};

exports.processUploadedOrder = async (legalMatterId, userId, file) => {
  let matter = null;
  if (legalMatterId) {
    matter = await Case.findOne({ _id: legalMatterId, citizenOwner: userId });
    if (!matter) {
      fs.unlinkSync(file.path);
      throw new Error("Legal Matter not found or unauthorized.");
    }
  }

  try {
    // 1. Extract Text (Fallback for DB storage)
    const extractedText = await pdfService.extractTextFromPDF(file.path);

    const ext = require('path').extname(file.path).toLowerCase();
    let mimeType = 'application/pdf';
    if (ext === '.jpg' || ext === '.jpeg') mimeType = 'image/jpeg';
    else if (ext === '.png') mimeType = 'image/png';
    else if (ext === '.webp') mimeType = 'image/webp';
    else if (ext === '.heic') mimeType = 'image/heic';
    else if (ext === '.heif') mimeType = 'image/heif';

    // Read PDF for visual OCR by Gemini
    const pdfData = fs.readFileSync(file.path).toString("base64");
    const inlinePdfParts = [{
      inlineData: {
        data: pdfData,
        mimeType: mimeType
      }
    }];

    // 2. Run Prompts in Parallel for speed
    const [summaryRes, terminologyRes, procedureRes, questionsRes] = await Promise.all([
      geminiService.generateRawContent(getCourtOrderSummaryPrompt(extractedText), inlinePdfParts, true),
      geminiService.generateRawContent(getCourtTerminologyPrompt(extractedText), inlinePdfParts, true),
      geminiService.generateRawContent(getCourtProcedurePrompt(extractedText), inlinePdfParts, true),
      geminiService.generateRawContent(getLawyerQuestionsPrompt(extractedText), inlinePdfParts, true)
    ]);

    // 3. Parse JSON Responses
    const summaryData = cleanJsonResponse(summaryRes);
    const terminologyData = cleanJsonResponse(terminologyRes);
    const procedureData = cleanJsonResponse(procedureRes);
    const questionsData = cleanJsonResponse(questionsRes);

    // 4. Save to Database
    const courtOrder = await CourtOrder.create({
      legalMatterId: matter ? matter._id : null,
      citizenOwner: userId,
      originalFileName: file.originalname,
      storedFilePath: `/uploads/documents/${file.filename}`, // Assuming it goes here
      extractedText: extractedText,
      
      aiSummary: {
        hearingSummary: summaryData.hearingSummary,
        whatHappened: summaryData.whatHappened || [],
        courtDirections: summaryData.courtDirections || []
      },
      importantDates: procedureData.importantDates || [],
      nextSteps: procedureData.nextSteps,
      courtTerminology: terminologyData.terminology || [],
      suggestedQuestions: questionsData.questions || []
    });

    // 5. Update Legal Matter Timeline / Status
    if (matter) {
      matter.lastAiInteraction = new Date();
      await matter.save();
    }

    return courtOrder;
  } catch (error) {
    // Cleanup on failure
    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
    throw error;
  }
};
