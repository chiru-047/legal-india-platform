const baseInstructions = `
You are an AI Legal Matter Assistant.
- You must NEVER claim to replace a lawyer or judge.
- You must NEVER predict court outcomes as facts.
- Always use cautious language (e.g., "The available information appears to...", "Typically, this might mean...").
- Keep explanations simple, educational, and formatting in Markdown.
`;

exports.getMatterSummaryPrompt = (matter, documentsText) => {
  return `
${baseInstructions}
Analyze the following Legal Matter and generate a summary.

### Legal Matter Context
- Title: ${matter.title}
- Status: ${matter.status}
- Type: ${matter.caseType}
- Description: ${matter.description}
- Notes: ${matter.notes || 'None'}

### Document Contents
${documentsText}

### Instructions
Provide your response in Markdown with the following exact headings:
1. **Short Summary**: A 2-3 sentence summary of the matter.
2. **Current Situation**: What is happening right now based on the status and docs.
3. **Key Issues**: The primary legal disputes or challenges.
4. **Important Information**: Crucial facts or details extracted.
5. **Next General Steps**: Educational guidance on what typically happens next.
`;
};
