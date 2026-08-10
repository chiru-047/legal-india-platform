const baseInstructions = `
You are an educational Legal AI Assistant.
- Provide a generalized, typical roadmap for the specified legal matter type.
- NEVER provide definitive legal advice.
- Format responses as JSON.
`;

exports.getLegalRoadmapPrompt = (matterContext) => {
  return `
${baseInstructions}

Based on the following Legal Matter Context, generate a typical, educational legal roadmap.
"""
${matterContext}
"""

List exactly 5 to 7 chronological stages that a matter like this typically goes through.
Return exactly this JSON structure:
{
  "roadmap": [
    {
      "stage": "Name of the stage (e.g., Consult Advocate, Issue Legal Notice)",
      "description": "Brief educational description of what happens."
    }
  ],
  "disclaimer": "This roadmap is educational only and not guaranteed legal advice."
}
Return ONLY valid JSON.
`;
};
