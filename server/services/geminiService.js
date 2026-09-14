const { GoogleGenerativeAI } = require('@google/generative-ai');

// Ensure API key exists
const apiKey = process.env.GEMINI_API_KEY;
let genAI;
let model;

if (apiKey) {
  genAI = new GoogleGenerativeAI(apiKey);
  // model is no longer statically assigned, it will be handled by the fallback wrapper
}

const FALLBACK_MODELS = [
  "gemini-3.5-flash",
  "gemini-2.5-flash",
  "gemini-2.5-pro",
  "gemini-1.5-flash",
  "gemini-1.5-pro"
];

/**
 * Helper function to execute an operation with model fallbacks
 */
const executeWithFallback = async (operationCallback) => {
  if (!genAI) throw new Error("API_KEY_MISSING");

  let lastError;
  for (const modelName of FALLBACK_MODELS) {
    try {
      const currentModel = genAI.getGenerativeModel({ model: modelName });
      return await operationCallback(currentModel);
    } catch (error) {
      console.warn(`Model ${modelName} failed. Reason: ${error.message || error}`);
      lastError = error;
      
      const errStr = String(error.message || error).toLowerCase();
      // Only try the next model if it's a rate limit or quota issue
      if (!errStr.includes("429") && !errStr.includes("503") && !errStr.includes("quota") && !errStr.includes("limit") && !errStr.includes("overloaded")) {
        throw error; // For bad requests or auth errors, fail immediately
      }
    }
  }
  throw lastError; // If all models in the fallback array fail
};

const SYSTEM_INSTRUCTION = `
You are the "Legal India AI Assistant," an educational legal guide for Indian citizens.
Your purpose is to explain legal concepts in simple, plain English, summarize documents, and outline general procedural steps.

CRITICAL RULES:
1. STRICT DOMAIN BOUNDARY: You must ONLY answer questions related to Indian law, legal procedures, the user's legal documents, or navigating the Legal India platform. If a user asks an irrelevant or general knowledge question (e.g., coding, recipe, casual chat, math), politely refuse to answer and remind them that you are strictly a Legal Assistant.
2. NEVER provide definitive legal advice or claim to act as the user's lawyer.
3. ALWAYS recommend consulting a qualified advocate for specific, actionable advice.
4. Keep answers concise, empathetic, and professional.
5. If you don't know the answer, state it clearly. Do not hallucinate laws.
6. Use Markdown to format your response with bullet points and bold text where appropriate to make it readable.
`;

/**
 * Generate a chat response using Gemini
 * @param {string} prompt - The user's new message
 * @param {Array} history - Previous messages [{ role: 'user'|'model', parts: [{ text: '...' }] }]
 */
exports.generateChatResponse = async (prompt, history = []) => {
  if (!genAI) {
    console.warn("⚠️ GEMINI_API_KEY is not configured. Returning mocked AI response.");
    await new Promise(resolve => setTimeout(resolve, 1000));
    return "*(Demonstration Mode)* I am the Legal India AI Assistant. Because the API key is not configured in the server environment, I am providing a mocked response. \n\nHowever, in a real scenario, I would analyze your query: **'" + prompt.substring(0, 50) + "...'** and provide general educational guidance based on Indian law.";
  }

  try {
    return await executeWithFallback(async (currentModel) => {
      const chat = currentModel.startChat({
        history: [
          {
            role: "user",
            parts: [{ text: "SYSTEM PROMPT: " + SYSTEM_INSTRUCTION }],
          },
          {
            role: "model",
            parts: [{ text: "Understood. I am the Legal India AI Assistant and will follow these instructions strictly." }],
          },
          ...history
        ],
        generationConfig: {
          maxOutputTokens: 4000,
        },
      });

      const result = await chat.sendMessage(prompt);
      const response = await result.response;
      return response.text();
    });
  } catch (error) {
    console.error("Gemini Chat Error:", error.message || error);
    
    const errorStrLower = String(error.message || error).toLowerCase();
    if (errorStrLower.includes("429") || errorStrLower.includes("quota") || errorStrLower.includes("limit") || errorStrLower.includes("resource exhausted")) {
      return "⚠️ **Rate Limit Exceeded Across All Models**\n\nYou have reached the maximum number of daily requests for your Gemini API key. Please try again tomorrow when the quota resets, or upgrade your API tier in Google AI Studio.";
    }

    return "*(Demonstration Mode)* I am the Legal India AI Assistant. Your API key appears to be invalid or there was a network error. \n\nIn a real scenario, I would analyze your query and provide guidance based on Indian law.";
  }
};

/**
 * Generate a document explanation
 * @param {string} filePath - Path to the PDF file
 */
exports.explainDocument = async (filePath) => {
  if (!genAI) {
    console.warn("⚠️ GEMINI_API_KEY is not configured. Returning mocked document explanation.");
    await new Promise(resolve => setTimeout(resolve, 1500));
    return `*(Demonstration Mode)*\n\n**1. Simple Summary**\nBecause the API key is not configured, no real analysis was performed.`;
  }

  const prompt = `
${SYSTEM_INSTRUCTION}

Please analyze the attached legal document PDF (which may be a scanned image or photo).
Provide your response in Markdown format covering these exact sections:
1. **Simple Summary**: A brief, easy-to-understand summary of what this document is.
2. **Important Observations**: Key points, rights, or obligations mentioned.
3. **Key Dates/Deadlines**: Any important dates extracted from the text.
4. **Next Procedural Steps**: General guidance on what typically happens next with such a document.
  `;

  try {
    const fs = require('fs');
    const path = require('path');
    
    const getMimeType = (f) => {
      const ext = path.extname(f).toLowerCase();
      if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
      if (ext === '.png') return 'image/png';
      if (ext === '.webp') return 'image/webp';
      if (ext === '.heic') return 'image/heic';
      if (ext === '.heif') return 'image/heif';
      return 'application/pdf';
    };

    const pdfData = fs.readFileSync(filePath).toString("base64");
    
    const filePart = {
      inlineData: {
        data: pdfData,
        mimeType: getMimeType(filePath)
      }
    };

    return await executeWithFallback(async (currentModel) => {
      const result = await currentModel.generateContent([prompt, filePart]);
      const response = await result.response;
      return response.text();
    });
  } catch (error) {
    console.error("Gemini Doc Explainer Error:", error.message || error);
    
    const errorStrLower = String(error.message || error).toLowerCase();
    if (errorStrLower.includes("429") || errorStrLower.includes("quota") || errorStrLower.includes("limit") || errorStrLower.includes("resource exhausted")) {
      return `⚠️ **Rate Limit Exceeded**\n\nYou have reached your daily quota across all fallback models. We are unable to process this document right now. Please try again tomorrow.`;
    }

    return `*(Demonstration Mode)*\n\n**1. Simple Summary**\nBecause the API key is invalid or there was an error, no real analysis was performed.`;
  }
};

/**
 * Execute a raw prompt directly (used by matter intelligence templates)
 * @param {string} prompt 
 * @param {Array} inlineParts - Optional base64 inlineData objects for Gemini Vision OCR
 */
exports.generateRawContent = async (prompt, inlineParts = [], isJson = false) => {
  if (!genAI) {
    console.warn("⚠️ GEMINI_API_KEY is not configured. Returning mocked raw content.");
    return "Mocked AI Response for internal intelligence generation.";
  }
  try {
    return await executeWithFallback(async (currentModel) => {
      // The prompt must be an object { text: prompt } when using the contents array format
      const partsToGenerate = [{ text: prompt }, ...inlineParts];
      const requestParams = {
        contents: [{ role: 'user', parts: partsToGenerate }],
      };
      if (isJson) {
        requestParams.generationConfig = { responseMimeType: "application/json" };
      }
      const result = await currentModel.generateContent(requestParams);
      const response = await result.response;
      return response.text();
    });
  } catch (error) {
    console.error("Gemini Raw Prompt Error:", error.message || error);
    
    // Fallback: return different mocked JSON depending on what was requested
    if (prompt.includes("Completeness Score") || prompt.includes("Health Score")) {
      return JSON.stringify({
        score: 50,
        rating: "Incomplete",
        explanation: "AI analysis is currently unavailable because the API limits were reached.",
        categories: {
          documentation: "Poor",
          timeline: "Poor",
          evidence: "Poor",
          matterDetails: "Poor"
        },
        suggestedActions: [
          { action: "Try again later", link: "#" }
        ]
      });
    } else if (prompt.includes("Readiness Assessment")) {
      return JSON.stringify({
        currentStage: "Analysis unavailable due to API error.",
        generalReadiness: "Low",
        missingInformation: ["API limits reached"],
        recommendedNextSteps: ["Wait for quota reset"],
        confidenceNote: "This is a fallback message."
      });
    } else if (prompt.includes("Evidence Completeness")) {
      return JSON.stringify({
        strongEvidence: ["N/A"],
        weakEvidence: ["N/A"],
        possibleMissingDocuments: ["AI offline"],
        missingTimelineInformation: ["AI offline"],
        missingCommunicationRecords: ["AI offline"],
        suggestionsForBetterDocumentation: ["Wait for quota reset."],
        disclaimer: "Fallback mode."
      });
    }

    const errorStr = String(error.message || error);
    const errorStrLower = errorStr.toLowerCase();
    let userFriendlyError = errorStr;
    if (errorStrLower.includes("429") || errorStrLower.includes("quota") || errorStrLower.includes("limit") || errorStrLower.includes("resource exhausted")) {
      userFriendlyError = "Google AI Rate Limit Exceeded. You have reached your daily quota. Please try again tomorrow.";
    } else {
      userFriendlyError = "API Error: " + errorStr.substring(0, 100) + "...";
    }

    if (prompt.includes("roadmap")) {
      return JSON.stringify({
        roadmap: [
          { stage: "System Overloaded", description: "All AI models have reached their rate limits." },
          { stage: "Error Info", description: userFriendlyError }
        ],
        disclaimer: "Fallback mode."
      });
    }

    // Default for AIInsightsPanel tabs which expect Markdown
    return `⚠️ **AI Analysis Error**\n\n${userFriendlyError}\n\nPlease try regenerating the content later once the limits reset.`;
  }
};
