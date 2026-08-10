const Review = require('../models/Review');
const Appointment = require('../models/Appointment');

exports.createReview = async (req, res) => {
  try {
    const { 
      lawyerId, appointmentId, legalMatterId, 
      overallRating, communicationRating, professionalismRating, 
      transparencyRating, valueRating, title, description 
    } = req.body;

    // Verify appointment belongs to citizen and is completed
    const appointment = await Appointment.findOne({
      _id: appointmentId,
      citizenId: req.user.id,
      lawyerId: lawyerId,
      status: 'Completed'
    });

    if (!appointment) {
      return res.status(403).json({ message: 'You can only review after a completed appointment.' });
    }

    // Check if review already exists for this appointment
    const existingReview = await Review.findOne({ appointmentId, citizenId: req.user.id });
    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this appointment.' });
    }

    const review = await Review.create({
      citizenId: req.user.id,
      lawyerId,
      appointmentId,
      legalMatterId,
      overallRating,
      communicationRating,
      professionalismRating,
      transparencyRating,
      valueRating,
      title,
      description
    });

    res.status(201).json({ success: true, data: review });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already reviewed this appointment.' });
    }
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getLawyerReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ lawyerId: req.params.id, isHidden: false })
      .populate('citizenId', 'fullName')
      .populate('legalMatterId', 'caseType')
      .sort({ createdAt: -1 });

    // Calculate averages
    const totalReviews = reviews.length;
    let avg = { overall: 0, communication: 0, professionalism: 0, transparency: 0, value: 0 };
    
    if (totalReviews > 0) {
      reviews.forEach(r => {
        avg.overall += r.overallRating;
        avg.communication += r.communicationRating;
        avg.professionalism += r.professionalismRating;
        avg.transparency += r.transparencyRating;
        avg.value += r.valueRating;
      });
      
      for (let key in avg) {
        avg[key] = Number((avg[key] / totalReviews).toFixed(1));
      }
    }

    res.json({ 
      success: true, 
      data: { reviews, averageRatings: avg, totalReviews } 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.updateReview = async (req, res) => {
  try {
    const { overallRating, title, description } = req.body; // allow partial updates
    const review = await Review.findOneAndUpdate(
      { _id: req.params.id, citizenId: req.user.id },
      { overallRating, title, description },
      { new: true }
    );
    if (!review) return res.status(404).json({ message: 'Review not found or unauthorized' });
    res.json({ success: true, data: review });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findOneAndDelete({ _id: req.params.id, citizenId: req.user.id });
    if (!review) return res.status(404).json({ message: 'Review not found or unauthorized' });
    res.json({ success: true, message: 'Review deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};
