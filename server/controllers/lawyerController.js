const User = require('../models/User');
const LawyerAvailability = require('../models/LawyerAvailability');

// @route   GET /api/lawyers
// @desc    Get all verified lawyers with pagination, search, and filtering
// @access  Public
exports.getLawyers = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 12, 
      search, 
      city, 
      practiceArea, 
      experience, 
      fee, 
      languages,
      sort,
      isVerified
    } = req.query;

    let query = { role: 'lawyer', isProfileComplete: true };

    // Apply filters
    if (isVerified === 'true') {
      query.isVerified = true;
    }

    if (search) {
      query.fullName = { $regex: search, $options: 'i' };
    }
    
    if (city) {
      query.city = { $regex: city, $options: 'i' };
    }

    if (practiceArea) {
      query.practiceAreas = { $in: [practiceArea] };
    }

    if (languages) {
      const langs = languages.split(',');
      query.languages = { $in: langs.map(l => new RegExp(l, 'i')) };
    }

    if (experience) {
      const [min, max] = experience.split('-').map(Number);
      if (max) {
        query.yearsOfExperience = { $gte: min, $lte: max };
      } else {
        query.yearsOfExperience = { $gte: min }; // e.g. 20+
      }
    }

    if (fee) {
      const [min, max] = fee.split('-').map(Number);
      if (max) {
        query.consultationFee = { $gte: min, $lte: max };
      } else {
        query.consultationFee = { $gte: min };
      }
    }

    // Determine Sorting
    let sortOption = { createdAt: -1 }; // default newest
    if (sort === 'experience_desc') sortOption = { yearsOfExperience: -1 };
    else if (sort === 'fee_asc') sortOption = { consultationFee: 1 };
    else if (sort === 'fee_desc') sortOption = { consultationFee: -1 };
    else if (sort === 'alphabetical') sortOption = { fullName: 1 };

    // Execute query with pagination
    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);
    const startIndex = (pageNumber - 1) * limitNumber;
    const total = await User.countDocuments(query);

    const lawyers = await User.find(query)
      .select('-password -email -phone') // Hide sensitive info for public directory
      .sort(sortOption)
      .skip(startIndex)
      .limit(limitNumber);

    res.json({
      success: true,
      count: lawyers.length,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber),
      data: lawyers
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};

// @route   GET /api/lawyers/:id
// @desc    Get single lawyer by ID
// @access  Public
exports.getLawyerById = async (req, res) => {
  try {
    const lawyer = await User.findOne({ _id: req.params.id, role: 'lawyer', isProfileComplete: true })
      .select('-password -email -phone'); // Keep some private unless appointment booked (in future)
      
    if (!lawyer) {
      return res.status(404).json({ message: 'Lawyer not found or profile not public' });
    }

    res.json({ success: true, data: lawyer });
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Lawyer not found' });
    }
    res.status(500).send('Server Error');
  }
};

// @route   PUT /api/lawyers/profile
// @desc    Update lawyer specific profile details (Onboarding/Settings)
// @access  Private (Lawyer only)
exports.updateLawyerProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'lawyer') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const {
      barCouncilNumber,
      yearsOfExperience,
      state,
      city,
      officeAddress,
      languages,
      practiceAreas,
      consultationFee,
      biography,
      education,
      availabilityStatus,
      isProfileComplete,
      dateOfBirth
    } = req.body;

    // Validate required fields for profile completion if setting isProfileComplete to true
    if (isProfileComplete === true || isProfileComplete === 'true') {
       if (!barCouncilNumber || !yearsOfExperience || !city || !practiceAreas) {
         return res.status(400).json({ message: 'Missing required fields for profile completion' });
       }
    }

    // Update fields
    if (barCouncilNumber !== undefined) user.barCouncilNumber = barCouncilNumber;
    if (yearsOfExperience !== undefined) user.yearsOfExperience = Number(yearsOfExperience);
    if (state !== undefined) user.state = state;
    if (city !== undefined) user.city = city;
    if (officeAddress !== undefined) user.officeAddress = officeAddress;
    if (dateOfBirth !== undefined) user.dateOfBirth = new Date(dateOfBirth);
    
    // Handle arrays (might come as comma separated string from form data)
    if (languages !== undefined) {
      user.languages = Array.isArray(languages) ? languages : languages.split(',').map(l => l.trim());
    }
    if (practiceAreas !== undefined) {
      user.practiceAreas = Array.isArray(practiceAreas) ? practiceAreas : practiceAreas.split(',').map(p => p.trim());
    }
    
    if (consultationFee !== undefined) user.consultationFee = Number(consultationFee);
    if (biography !== undefined) user.biography = biography;
    if (education !== undefined) user.education = education;
    if (availabilityStatus !== undefined) user.availabilityStatus = availabilityStatus === 'true' || availabilityStatus === true;
    
    if (isProfileComplete !== undefined) {
       user.isProfileComplete = isProfileComplete === 'true' || isProfileComplete === true;
    }

    await user.save();

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};

exports.getAvailability = async (req, res) => {
  try {
    const availability = await LawyerAvailability.find({ lawyerId: req.user.id });
    res.json({ success: true, data: availability });
  } catch (error) {
    res.status(500).send('Server Error');
  }
};

exports.setAvailability = async (req, res) => {
  try {
    const { availability } = req.body;
    // availability is an array of { dayOfWeek, startTime, endTime, isAvailable }
    await LawyerAvailability.deleteMany({ lawyerId: req.user.id });
    
    const newAvailability = availability.map(a => ({
      ...a,
      lawyerId: req.user.id
    }));
    
    await LawyerAvailability.insertMany(newAvailability);
    res.json({ success: true, message: 'Availability updated' });
  } catch (error) {
    res.status(500).send('Server Error');
  }
};
