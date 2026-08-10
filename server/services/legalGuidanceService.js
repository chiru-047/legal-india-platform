const geminiService = require('./geminiService');
const { getMatterContext } = require('./aiMatterService');
const { getReadinessPrompt } = require('../prompts/readinessAssessment');
const { getEvidenceCompletenessPrompt } = require('../prompts/evidenceCompleteness');
const { getLegalRoadmapPrompt } = require('../prompts/legalRoadmap');
const { getHealthScorePrompt } = require('../prompts/healthScore');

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

const fetchAndFormatContext = async (matterId, userId) => {
  // Reuse the existing robust context fetcher
  const { matter, documentsText } = await getMatterContext(matterId, userId);
  return `
Title: ${matter.title}
Description: ${matter.description}
Status: ${matter.status}
Notes: ${matter.notes || 'None'}
Assigned Lawyer: ${matter.assignedLawyer ? 'Yes' : 'No'}
Uploaded Documents Text (Snippet):
${documentsText}
  `;
};

exports.getReadinessAssessment = async (matterId, userId) => {
  const context = await fetchAndFormatContext(matterId, userId);
  const rawData = await geminiService.generateRawContent(getReadinessPrompt(context));
  return cleanJsonResponse(rawData);
};

exports.getEvidenceCheck = async (matterId, userId) => {
  const context = await fetchAndFormatContext(matterId, userId);
  const rawData = await geminiService.generateRawContent(getEvidenceCompletenessPrompt(context));
  return cleanJsonResponse(rawData);
};

exports.getRoadmap = async (matterId, userId) => {
  const context = await fetchAndFormatContext(matterId, userId);
  const rawData = await geminiService.generateRawContent(getLegalRoadmapPrompt(context));
  return cleanJsonResponse(rawData);
};

exports.getHealthScore = async (matterId, userId) => {
  const context = await fetchAndFormatContext(matterId, userId);
  const rawData = await geminiService.generateRawContent(getHealthScorePrompt(context));
  return cleanJsonResponse(rawData);
};
