const User = require('../models/User');
const Case = require('../models/Case');

exports.recommendLawyers = async (matterId, citizenOwnerId) => {
  // 1. Fetch the matter to get its requirements
  const matter = await Case.findOne({ _id: matterId, citizenOwner: citizenOwnerId });
  if (!matter) {
    throw new Error('Legal Matter not found');
  }

  // 2. Query MongoDB for active verified lawyers matching the practice area or city
  // For simplicity, we try to match the caseType with the lawyer's practice areas,
  // or return highly rated verified lawyers.
  
  let query = { 
    role: 'lawyer',
    'lawyerProfile.isVerified': true
  };

  // Build an aggregate of matching criteria (simplified recommendation algorithm)
  // In a real app, this would use geospatial search, detailed NLP matching, etc.
  let matchingLawyers = await User.find(query)
    .select('-password -__v')
    .lean();

  // Score them based on matches
  matchingLawyers = matchingLawyers.map(lawyer => {
    let score = 0;
    const profile = lawyer.lawyerProfile || {};
    
    // Match Practice Area
    if (profile.practiceAreas && profile.practiceAreas.includes(matter.caseType)) {
      score += 10;
    }
    
    // Match City (if case city exists)
    if (matter.city && profile.city && matter.city.toLowerCase() === profile.city.toLowerCase()) {
      score += 5;
    }

    // Boost for high experience
    if (profile.experienceYears >= 10) {
      score += 3;
    }

    // Boost for high rating
    if (profile.rating >= 4.5) {
      score += 2;
    }

    return { ...lawyer, recommendationScore: score };
  });

  // Sort by highest score first, return top 10
  matchingLawyers.sort((a, b) => b.recommendationScore - a.recommendationScore);
  
  return matchingLawyers.slice(0, 10);
};
