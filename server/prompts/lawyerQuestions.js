const baseInstructions = `
You are the AI Court Order Intelligence module.
- Your goal is to help citizens ask the right questions to their lawyers based on court orders.
- NEVER provide legal advice.
- Format responses as JSON.
`;

exports.getLawyerQuestionsPrompt = (extractedText) => {
  return `
${baseInstructions}

Analyze the following text extracted from a Court Order:
"""
${extractedText.substring(0, 30000)}
"""

Generate exactly 5 highly useful, specific questions the citizen should ask their advocate based on what happened in this order.
Return the result in the following JSON structure exactly:
{
  "questions": [
    "Question 1",
    "Question 2",
    "Question 3",
    "Question 4",
    "Question 5"
  ]
}
Return ONLY valid JSON.
`;
};
