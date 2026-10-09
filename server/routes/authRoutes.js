const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const uploadMiddleware = require('../middleware/uploadMiddleware');

// Validation rules
const registerValidation = [
  check('fullName', 'Full Name is required').not().isEmpty(),
  check('email', 'Please include a valid email').isEmail(),
  check('password', 'Password must be 8 or more characters, contain at least one uppercase letter, one lowercase letter, one number, and one special character')
    .isLength({ min: 8 })
    .matches(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9]).{8,}$/, "i"),
  check('role', 'Role is required').isIn(['citizen', 'lawyer'])
];

const loginValidation = [
  check('email', 'Please include a valid email').isEmail(),
  check('password', 'Password is required').exists()
];

// Routes
router.post('/register', registerValidation, authController.register);
router.post('/login', loginValidation, authController.login);
router.post('/logout', authController.logout);

router.get('/profile', authMiddleware, authController.getProfile);
router.get('/check-auth', authMiddleware, authController.getProfile); // Re-use getProfile to verify token
router.get('/export', authMiddleware, authController.exportUserData);

router.put('/profile', authMiddleware, uploadMiddleware.single('profilePicture'), authController.updateProfile);

router.post('/verify-otp', authController.verifyOtp);

module.exports = router;
