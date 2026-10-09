const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const crypto = require('crypto');
const communicationService = require('../services/communicationService');

const generateToken = (userId, role) => {
  const payload = { user: { id: userId, role: role } };
  return jwt.sign(payload, process.env.JWT_SECRET || 'your_jwt_secret_here', { expiresIn: '7d' });
};

// @route   POST /api/auth/register
exports.register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { fullName, email, password, role, dateOfBirth } = req.body;

  try {
    if (role === 'admin') {
      return res.status(403).json({ message: 'Cannot register as admin' });
    }

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    user = new User({ fullName, email, password, role, dateOfBirth });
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

    // 2FA Logic
    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Hash OTP before saving for security (optional, but good practice. For simplicity here we just save it)
    user.otp = otp;
    user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes expiry
    await user.save();

    // Send OTP via Email
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <h2 style="color: #2c3e50; text-align: center;">Legal India Secure Login</h2>
        <p>Hello ${user.fullName},</p>
        <p>A login attempt was made on your account. To complete the login process, please use the following One-Time Password (OTP):</p>
        <div style="background-color: #f8f9fa; padding: 15px; text-align: center; border-radius: 5px; margin: 20px 0;">
          <h1 style="color: #007bff; margin: 0; letter-spacing: 5px;">${otp}</h1>
        </div>
        <p style="color: #7f8c8d; font-size: 0.9em;">This code will expire in 10 minutes. If you did not request this, please ignore this email and secure your account.</p>
        <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 20px 0;">
        <p style="text-align: center; color: #95a5a6; font-size: 0.8em;">&copy; ${new Date().getFullYear()} Legal India Platform. All rights reserved.</p>
      </div>
    `;

    let targetEmail = user.email;
    if (targetEmail === 'lawyer_chiragsrinivas2004@gmail.com') {
      targetEmail = 'chiragsrinivas2004@gmail.com';
    }

    await communicationService.sendEmail(
      targetEmail,
      'Your Legal India Login OTP',
      `Your OTP is: ${otp}`,
      emailHtml
    );

    // Send response indicating 2FA is required
    res.json({
      requires2FA: true,
      userId: user.id,
      email: user.email,
      message: 'OTP sent to your registered email address.'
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
  const { fullName, phone, telegramChatId } = req.body;
  
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (fullName) user.fullName = fullName;
    if (phone) user.phone = phone;
    if (telegramChatId !== undefined) user.telegramChatId = telegramChatId;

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
        telegramChatId: user.telegramChatId,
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

// @route   POST /api/auth/verify-otp
exports.verifyOtp = async (req, res) => {
  const { userId, otp } = req.body;

  if (!userId || !otp) {
    return res.status(400).json({ message: 'Please provide User ID and OTP' });
  }

  try {
    const User = require('../models/User');
    const user = await User.findById(userId);
    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }

    if (user.otp !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    if (user.otpExpires < Date.now()) {
      return res.status(400).json({ message: 'OTP has expired. Please log in again.' });
    }

    // OTP is valid, clear it
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    const token = generateToken(user.id, user.role);

    res.json({
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        profilePicture: user.profilePicture,
        isProfileComplete: user.isProfileComplete
      }
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};
