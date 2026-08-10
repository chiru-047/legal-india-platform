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
  try {
    return JSON.parse(cleaned);
  } catch (err) {
    console.error("Failed to parse AI JSON response:", cleaned);
    throw new Error("AI returned malformed JSON");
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
    // 1. Extract Text
    const extractedText = await pdfService.extractTextFromPDF(file.path);

    // 2. Run Prompts in Parallel for speed
    const [summaryRes, terminologyRes, procedureRes, questionsRes] = await Promise.all([
      geminiService.generateRawContent(getCourtOrderSummaryPrompt(extractedText)),
      geminiService.generateRawContent(getCourtTerminologyPrompt(extractedText)),
      geminiService.generateRawContent(getCourtProcedurePrompt(extractedText)),
      geminiService.generateRawContent(getLawyerQuestionsPrompt(extractedText))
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
