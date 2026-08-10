const { GoogleGenerativeAI } = require('@google/generative-ai');

// Ensure API key exists
const apiKey = process.env.GEMINI_API_KEY;
let genAI;
let model;

if (apiKey) {
  genAI = new GoogleGenerativeAI(apiKey);
  model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" });
}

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
  if (!model) {
    console.warn("⚠️ GEMINI_API_KEY is not configured. Returning mocked AI response.");
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    return "*(Demonstration Mode)* I am the Legal India AI Assistant. Because the API key is not configured in the server environment, I am providing a mocked response. \n\nHowever, in a real scenario, I would analyze your query: **'" + prompt.substring(0, 50) + "...'** and provide general educational guidance based on Indian law.";
  }

  try {
    const chat = model.startChat({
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
  } catch (error) {
    console.error("Gemini Chat Error:", error.message || error);
    
    if (String(error.message || error).includes("429")) {
      return "⚠️ **Rate Limit Exceeded**\n\nYou have reached the maximum number of daily requests for your Gemini API key (Free Tier limits). Please try again tomorrow, or upgrade your API tier in Google AI Studio.";
    }

    return "*(Demonstration Mode)* I am the Legal India AI Assistant. Your API key appears to be invalid or there was a network error. \n\nIn a real scenario, I would analyze your query and provide guidance based on Indian law.";
  }
};

/**
 * Generate a document explanation
 * @param {string} filePath - Path to the PDF file
 */
exports.explainDocument = async (filePath) => {
  if (!model) {
    console.warn("⚠️ GEMINI_API_KEY is not configured. Returning mocked document explanation.");
    await new Promise(resolve => setTimeout(resolve, 1500));
    return `*(Demonstration Mode)*

**1. Simple Summary**
This appears to be a legal document related to your case. Because the AI is running in demonstration mode, no real analysis was performed.

**2. Important Observations**
- The document has been uploaded successfully for analysis.
- Key entities and claims would normally be summarized here.

**3. Key Dates/Deadlines**
- No dates could be extracted in demo mode.

**4. Next Procedural Steps**
- Consult your assigned advocate for next steps.
`;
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
    const pdfData = fs.readFileSync(filePath).toString("base64");
    
    const filePart = {
      inlineData: {
        data: pdfData,
        mimeType: "application/pdf"
      }
    };

    const result = await model.generateContent([prompt, filePart]);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini Doc Explainer Error:", error.message || error);
    
    if (String(error.message || error).includes("429")) {
      return `⚠️ **Rate Limit Exceeded**
      
You have reached your daily quota for the Gemini API. We are unable to process this document right now. Please wait until your quota resets tomorrow, or upgrade your Google AI Studio billing tier.`;
    }

    return `*(Demonstration Mode)*

**1. Simple Summary**
This appears to be a legal document related to your case. Because the API key is invalid or there was an error, no real analysis was performed.

**2. Important Observations**
- The document has been uploaded successfully for analysis.
- Key entities and claims would normally be summarized here.

**3. Key Dates/Deadlines**
- No dates could be extracted in demo mode.

**4. Next Procedural Steps**
- Consult your assigned advocate for next steps.
`;
  }
};

/**
 * Execute a raw prompt directly (used by matter intelligence templates)
 * @param {string} prompt 
 */
exports.generateRawContent = async (prompt) => {
  if (!model) {
    console.warn("⚠️ GEMINI_API_KEY is not configured. Returning mocked raw content.");
    return "Mocked AI Response for internal intelligence generation.";
  }
  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini Raw Prompt Error:", error.message || error);
    
    // Fallback: return different mocked JSON depending on what was requested
    if (prompt.includes("Completeness Score") || prompt.includes("Health Score")) {
      return JSON.stringify({
        score: 50,
        rating: "Incomplete",
        explanation: "AI analysis is currently unavailable because the API key is invalid. Please configure your API key.",
        categories: {
          documentation: "Poor",
          timeline: "Poor",
          evidence: "Poor",
          matterDetails: "Poor"
        },
        suggestedActions: [
          { action: "Configure Gemini API Key in .env", link: "#" }
        ]
      });
    } else if (prompt.includes("Readiness Assessment")) {
      return JSON.stringify({
        currentStage: "Analysis unavailable due to API error.",
        generalReadiness: "Low",
        missingInformation: ["API Key missing or invalid"],
        recommendedNextSteps: ["Configure GEMINI_API_KEY"],
        confidenceNote: "This is a fallback message."
      });
    } else if (prompt.includes("Evidence Completeness")) {
      return JSON.stringify({
        strongEvidence: ["N/A"],
        weakEvidence: ["N/A"],
        possibleMissingDocuments: ["AI offline"],
        missingTimelineInformation: ["AI offline"],
        missingCommunicationRecords: ["AI offline"],
        suggestionsForBetterDocumentation: ["Fix API key to restore functionality."],
        disclaimer: "Fallback mode."
      });
    }

    const errorStr = String(error.message || error);
    let userFriendlyError = errorStr;
    if (errorStr.includes("429 Too Many Requests")) {
      userFriendlyError = "Google AI Rate Limit Exceeded. Please try again in 1 minute.";
    } else {
      userFriendlyError = "API Error: " + errorStr.substring(0, 100) + "...";
    }

    if (prompt.includes("roadmap")) {
      return JSON.stringify({
        roadmap: [
          { stage: "Setup", description: "Configure API key for AI features to work." },
          { stage: "Error Info", description: userFriendlyError }
        ],
        disclaimer: "Fallback mode."
      });
    }

    return JSON.stringify({ error: userFriendlyError });
  }
};
