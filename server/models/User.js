const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['citizen', 'lawyer', 'admin'],
    default: 'citizen'
  },
  phone: {
    type: String,
    default: ''
  },
  profilePicture: {
    type: String,
    default: ''
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  
  // 2FA Fields
  otp: {
    type: String
  },
  otpExpires: {
    type: Date
  },
  
  telegramChatId: {
    type: String,
    default: ''
  },
  
  // Citizen Specific Fields
  address: { type: String, default: '' },
  dateOfBirth: { type: Date },
  savedLawyers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  dashboardPreferences: {
    type: Object,
    default: {
      showHearings: true,
      showDeadlines: true,
      showTasks: true,
      showHealth: true,
      showNotifications: true
    }
  },

  // Lawyer Specific Fields
  barCouncilNumber: { type: String, default: '' },
  yearsOfExperience: { type: Number, default: 0 },
  state: { type: String, default: '' },
  city: { type: String, default: '' },
  officeAddress: { type: String, default: '' },
  languages: { type: [String], default: [] },
  practiceAreas: {
    type: [String],
    enum: [
      'Consumer Law', 'Civil Law', 'Criminal Law', 'Family Law', 
      'Property Law', 'Cyber Law', 'Corporate Law', 'Labour Law', 
      'Tax Law', 'Motor Accident Claims', 'Constitutional Law', 'Other'
    ],
    default: []
  },
  consultationFee: { type: Number, default: 0 },
  verificationStatus: { 
    type: String, 
    enum: ['Pending', 'Approved', 'Rejected', 'Suspended'], 
    default: 'Pending' 
  },
  biography: { type: String, default: '' },
  education: { type: String, default: '' },
  availabilityStatus: { type: Boolean, default: true },
  isProfileComplete: { type: Boolean, default: false } // To track if lawyer finished onboarding
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
