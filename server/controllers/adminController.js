const User = require('../models/User');
const Review = require('../models/Review');
const Case = require('../models/Case');
const Appointment = require('../models/Appointment');

exports.getDashboardStats = async (req, res) => {
  try {
    const totalCitizens = await User.countDocuments({ role: 'citizen' });
    const totalLawyers = await User.countDocuments({ role: 'lawyer' });
    const verifiedLawyers = await User.countDocuments({ role: 'lawyer', 'lawyerProfile.verificationStatus': 'Approved' });
    const pendingLawyers = await User.countDocuments({ role: 'lawyer', 'lawyerProfile.verificationStatus': 'Pending' });
    
    const totalMatters = await Case.countDocuments();
    const totalAppointments = await Appointment.countDocuments();
    const totalReviews = await Review.countDocuments();

    // Chart Data Example - Matters by Status
    const mattersByStatus = await Case.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Registrations over time (last 6 months - simplistic)
    // In a real app, this would use proper date aggregation.
    
    res.json({
      success: true,
      data: {
        totals: {
          citizens: totalCitizens,
          lawyers: totalLawyers,
          verifiedLawyers,
          pendingLawyers,
          matters: totalMatters,
          appointments: totalAppointments,
          reviews: totalReviews
        },
        charts: {
          mattersByStatus
        }
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// Lawyer Verification Management
exports.getLawyers = async (req, res) => {
  try {
    const { status } = req.query; // 'Pending', 'Approved', 'Rejected', 'Suspended'
    const query = { role: 'lawyer' };
    if (status) query['lawyerProfile.verificationStatus'] = status;
    
    const lawyers = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: lawyers });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.updateLawyerStatus = async (req, res) => {
  try {
    const { status } = req.body; // 'Approved', 'Rejected', 'Suspended'
    const lawyer = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'lawyer' },
      { 'lawyerProfile.verificationStatus': status },
      { new: true }
    ).select('-password');
    
    if (!lawyer) return res.status(404).json({ message: 'Lawyer not found' });
    res.json({ success: true, data: lawyer });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// Review Moderation
exports.getReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate('citizenId', 'fullName email')
      .populate('lawyerId', 'fullName email')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: reviews });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.moderateReview = async (req, res) => {
  try {
    const { isHidden } = req.body;
    const review = await Review.findByIdAndUpdate(req.params.id, { isHidden }, { new: true });
    if (!review) return res.status(404).json({ message: 'Review not found' });
    res.json({ success: true, data: review });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.deleteReviewAdmin = async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    res.json({ success: true, message: 'Review deleted permanently' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};
