const baseInstructions = `
You are an educational Legal AI Assistant.
- Evaluate the completeness of the documentation and details.
- DO NOT predict winning probabilities.
- DO NOT guarantee outcomes.
- Format responses as JSON.
`;

exports.getHealthScorePrompt = (matterContext) => {
  return `
${baseInstructions}

Analyze the following Legal Matter Context to calculate a Completeness Score.
"""
${matterContext}
"""

Calculate a score out of 100 based strictly on how thoroughly documented and detailed the matter is.
Return exactly this JSON structure:
{
  "score": 0, // Integer between 0 and 100
  "rating": "Excellent, Good, Needs Improvement, or Incomplete",
  "explanation": "Explain why this score was given based on documentation and details.",
  "categories": {
    "documentation": "Good/Poor",
    "timeline": "Good/Poor",
    "evidence": "Good/Poor",
    "matterDetails": "Good/Poor"
  },
  "suggestedActions": [
    {
      "action": "e.g., Upload Invoice, Add Communication Records",
      "link": "Where to do this (e.g., /citizen/documents, /citizen/legal-matters)"
    }
  ]
}
Return ONLY valid JSON.
`;
};
