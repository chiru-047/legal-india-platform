const aiMatterService = require('../services/aiMatterService');

exports.generateSummary = async (req, res) => {
  try {
    const summary = await aiMatterService.generateSummary(req.params.id, req.user.id);
    res.json({ success: true, data: summary });
  } catch (error) {
    console.error('AI Summary Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

exports.analyzeEvidence = async (req, res) => {
  try {
    const analysis = await aiMatterService.analyzeEvidence(req.params.id, req.user.id);
    res.json({ success: true, data: analysis });
  } catch (error) {
    console.error('Evidence Analysis Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

exports.generateProcedureGuide = async (req, res) => {
  try {
    const guide = await aiMatterService.generateProcedureGuide(req.params.id, req.user.id);
    res.json({ success: true, data: guide });
  } catch (error) {
    console.error('Procedure Guide Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

exports.suggestQuestions = async (req, res) => {
  try {
    const suggestions = await aiMatterService.suggestQuestions(req.params.id, req.user.id);
    res.json({ success: true, data: suggestions });
  } catch (error) {
    console.error('Question Suggestions Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};
