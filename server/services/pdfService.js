const fs = require('fs');
const pdfParse = require('pdf-parse');

/**
 * Extracts text from a PDF file
 * @param {string} filePath - Absolute path to the saved PDF file
 * @returns {Promise<string>} - The extracted text
 */
exports.extractTextFromPDF = async (filePath) => {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const { PDFParse } = require('pdf-parse');
    const parser = new PDFParse({ data: dataBuffer });
    const result = await parser.getText();
    const text = result.text;
    
    // Ensure we don't return an empty string if extraction fails silently
    if (!text || text.trim().length === 0) {
      return "[Scanned PDF Document - Text could not be extracted automatically]";
    }
    
    return text;
  } catch (error) {
    console.error("PDF Extraction Error:", error);
    throw new Error(error.message || "Failed to parse PDF document.");
  }
};
