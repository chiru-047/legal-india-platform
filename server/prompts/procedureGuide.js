const baseInstructions = `
You are an AI Legal Matter Assistant.
- You must NEVER claim to replace a lawyer or judge.
- You must NEVER predict court outcomes as facts.
- Always use cautious language (e.g., "The available information appears to...").
- Keep explanations simple, educational, and formatting in Markdown.
`;

exports.getProcedureGuidePrompt = (matter) => {
  return `
${baseInstructions}
The user is asking for a general procedural guide based on their Legal Matter.

### Legal Matter Context
- Title: ${matter.title}
- Status: ${matter.status}
- Type: ${matter.caseType}
- Description: ${matter.description}

### Instructions
Provide an educational guide in Markdown on what the typical legal procedure looks like for a case of type "${matter.caseType}" in India, especially given that its current status is "${matter.status}".
Ensure you mention that real-world procedures vary and advise consulting an advocate.
`;
};
