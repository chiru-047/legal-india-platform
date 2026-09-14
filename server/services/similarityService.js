const fs = require('fs');
const path = require('path');

// Basic natural language processing utilities for TF-IDF
function tokenize(text) {
  if (!text) return [];
  return text.toLowerCase()
    .replace(/[^\w\s]/gi, '')
    .split(/\s+/)
    .filter(word => word.length > 2);
}

function calculateTf(term, documentTokens) {
  let count = 0;
  for (const token of documentTokens) {
    if (token === term) count++;
  }
  return count / documentTokens.length;
}

function calculateIdf(term, documents) {
  let docsWithTerm = 0;
  for (const doc of documents) {
    if (doc.includes(term)) {
      docsWithTerm++;
    }
  }
  if (docsWithTerm === 0) return 0;
  return Math.log(documents.length / docsWithTerm);
}

function calculateCosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Searches for similar cases using a TF-IDF and Cosine Similarity approach
 * @param {string} queryText - The text to search for (e.g., Matter description)
 * @param {number} topK - Number of results to return
 */
exports.findSimilarCases = async (queryText, topK = 3) => {
  try {
    // Load dataset
    const datasetPath = path.join(__dirname, '..', 'data', 'legal_cases.json');
    if (!fs.existsSync(datasetPath)) {
      console.warn("Legal cases dataset not found.");
      return [];
    }
    
    const casesData = JSON.parse(fs.readFileSync(datasetPath, 'utf8'));
    
    if (!queryText || casesData.length === 0) return [];

    // Preprocess dataset
    const documentTokensList = casesData.map(c => {
      const combinedText = `${c.caseName} ${c.category} ${c.description} ${c.keywords.join(' ')}`;
      return tokenize(combinedText);
    });

    // Extract all unique terms across all documents + query
    const queryTokens = tokenize(queryText);
    const vocabulary = new Set();
    
    documentTokensList.forEach(doc => doc.forEach(token => vocabulary.add(token)));
    queryTokens.forEach(token => vocabulary.add(token));
    
    const vocabArray = Array.from(vocabulary);

    // Calculate IDF for all terms based on dataset
    const idfMap = {};
    vocabArray.forEach(term => {
      idfMap[term] = calculateIdf(term, documentTokensList);
    });

    // Vectorize the query
    const queryVector = vocabArray.map(term => {
      const tf = calculateTf(term, queryTokens);
      return tf * idfMap[term];
    });

    // Vectorize documents and calculate similarity
    const results = casesData.map((caseItem, index) => {
      const docTokens = documentTokensList[index];
      
      const docVector = vocabArray.map(term => {
        const tf = calculateTf(term, docTokens);
        return tf * idfMap[term];
      });

      const similarity = calculateCosineSimilarity(queryVector, docVector);
      
      return {
        ...caseItem,
        similarityScore: Math.round(similarity * 100) // Convert to percentage
      };
    });

    // Sort by descending similarity and return top K
    return results
      .filter(r => r.similarityScore > 0)
      .sort((a, b) => b.similarityScore - a.similarityScore)
      .slice(0, topK);

  } catch (error) {
    console.error("Similarity Search Error:", error);
    return [];
  }
};
