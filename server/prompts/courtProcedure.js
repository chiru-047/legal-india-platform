const baseInstructions = `
You are the AI Court Order Intelligence module.
- Your goal is to explain court orders to ordinary citizens in very simple English.
- NEVER provide legal advice.
- Format responses as JSON.
`;

exports.getCourtProcedurePrompt = (extractedText) => {
  return `
${baseInstructions}

Analyze the following text extracted from a Court Order:
"""
${extractedText.substring(0, 30000)}
"""

Based on this order, extract:
1. Important Dates (e.g., Next Hearing Date, Submission Deadlines).
2. Next Steps (What generally happens next in this stage of the legal process).

Return the result in the following JSON structure exactly:
{
  "importantDates": [
    {
      "label": "e.g., Next Hearing",
      "dateValue": "e.g., 24th Oct 2023 or 'Not mentioned'"
    }
  ],
  "nextSteps": "Plain English paragraph explaining what typically happens next. Use cautious language."
}
Return ONLY valid JSON.
`;
};
