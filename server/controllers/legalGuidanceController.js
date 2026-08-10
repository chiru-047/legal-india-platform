const legalGuidanceService = require('../services/legalGuidanceService');
const lawyerRecommendationService = require('../services/lawyerRecommendationService');

exports.getReadiness = async (req, res) => {
  try {
    const data = await legalGuidanceService.getReadinessAssessment(req.params.id, req.user.id);
    res.json({ success: true, data });
  } catch (error) {
    console.error('Readiness Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

exports.getEvidenceCheck = async (req, res) => {
  try {
    const data = await legalGuidanceService.getEvidenceCheck(req.params.id, req.user.id);
    res.json({ success: true, data });
  } catch (error) {
    console.error('Evidence Check Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

exports.getRoadmap = async (req, res) => {
  try {
    const data = await legalGuidanceService.getRoadmap(req.params.id, req.user.id);
    res.json({ success: true, data });
  } catch (error) {
    console.error('Roadmap Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

exports.getHealthScore = async (req, res) => {
  try {
    const data = await legalGuidanceService.getHealthScore(req.params.id, req.user.id);
    res.json({ success: true, data });
  } catch (error) {
    console.error('Health Score Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

exports.getRecommendedLawyers = async (req, res) => {
  try {
    const data = await lawyerRecommendationService.recommendLawyers(req.params.id, req.user.id);
    res.json({ success: true, data });
  } catch (error) {
    console.error('Lawyer Recommendation Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};
