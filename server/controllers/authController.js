const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

const generateToken = (userId, role) => {
  const payload = { user: { id: userId, role: role } };
  return jwt.sign(payload, process.env.JWT_SECRET || 'your_jwt_secret_here', { expiresIn: '7d' });
};

// @route   POST /api/auth/register
exports.register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { fullName, email, password, role } = req.body;

  try {
    if (role === 'admin') {
      return res.status(403).json({ message: 'Cannot register as admin' });
    }

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    user = new User({ fullName, email, password, role });
    await user.save();

    const token = generateToken(user.id, user.role);

    res.status(201).json({
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};

// @route   POST /api/auth/login
exports.login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email, password } = req.body;

  try {
    let user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid Credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid Credentials' });
    }

    const token = generateToken(user.id, user.role);

    res.json({
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        profilePicture: user.profilePicture
      }
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};

// @route   POST /api/auth/logout
exports.logout = (req, res) => {
  // Token invalidation should be handled on frontend by destroying token
  // Blacklisting token is an option, but for now we just return success
  res.json({ message: 'Logged out successfully' });
};

// @route   GET /api/auth/check-auth
// @route   GET /api/auth/profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};

// @route   PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
  const { fullName, phone } = req.body;
  
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (fullName) user.fullName = fullName;
    if (phone) user.phone = phone;

    if (req.file) {
      user.profilePicture = `/uploads/profiles/${req.file.filename}`;
    }

    await user.save();
    
    res.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        phone: user.phone,
        profilePicture: user.profilePicture
      }
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};

exports.exportUserData = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select('-password');
    const Case = require('../models/Case');
    const Appointment = require('../models/Appointment');
    const Document = require('../models/Document');
    
    const cases = await Case.find({ $or: [{ citizenOwner: userId }, { assignedLawyer: userId }] });
    const appointments = await Appointment.find({ $or: [{ citizenId: userId }, { lawyerId: userId }] });
    const documents = await Document.find({ uploadedBy: userId }).select('-fileUrl -fileKey');

    const exportData = {
      profile: user,
      cases,
      appointments,
      documents
    };

    res.status(200).json({ success: true, data: exportData });
  } catch (error) {
    console.error('Export Error:', error);
    res.status(500).json({ success: false, message: 'Server error generating export' });
  }
};
