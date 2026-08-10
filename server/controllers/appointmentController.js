const Appointment = require('../models/Appointment');
const Case = require('../models/Case');
const User = require('../models/User');

exports.createAppointment = async (req, res) => {
  try {
    const { lawyerId, legalMatterId, appointmentType, meetingMode, preferredDate, preferredTime, purpose } = req.body;
    
    // Validate past dates (simple backend check)
    if (new Date(preferredDate) < new Date(new Date().setHours(0,0,0,0))) {
      return res.status(400).json({ message: 'Cannot book an appointment in the past.' });
    }

    // Verify matter belongs to citizen
    const legalMatter = await Case.findOne({ _id: legalMatterId, citizenOwner: req.user.id });
    if (!legalMatter) {
      return res.status(403).json({ message: 'Legal matter not found or unauthorized.' });
    }

    const appointment = await Appointment.create({
      citizenId: req.user.id,
      lawyerId,
      legalMatterId,
      appointmentType,
      meetingMode,
      preferredDate,
      preferredTime,
      purpose,
      status: 'Pending'
    });

    res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getCitizenAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ citizenId: req.user.id })
      .populate('lawyerId', 'fullName lawyerProfile.city')
      .populate('legalMatterId', 'title')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: appointments });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getLawyerAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ lawyerId: req.user.id })
      .populate('citizenId', 'fullName email phone')
      .populate('legalMatterId', 'title caseType')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: appointments });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getAppointmentDetails = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('citizenId', 'fullName email phone city')
      .populate('lawyerId', 'fullName email lawyerProfile')
      .populate('legalMatterId', 'title caseType status description');

    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    // Auth check
    if (appointment.citizenId._id.toString() !== req.user.id && appointment.lawyerId._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    res.json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.acceptAppointment = async (req, res) => {
  try {
    const { confirmedDate, confirmedTime, notes } = req.body;
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, lawyerId: req.user.id },
      { status: 'Accepted', confirmedDate, confirmedTime, notes },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ message: 'Not found or unauthorized' });

    // Automatically ensure the matter is assigned to this lawyer if it wasn't already (optional business logic)
    await Case.findByIdAndUpdate(appointment.legalMatterId, { assignedLawyer: req.user.id });

    res.json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.rejectAppointment = async (req, res) => {
  try {
    const { rejectionReason } = req.body;
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, lawyerId: req.user.id },
      { status: 'Rejected', rejectionReason },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ message: 'Not found or unauthorized' });
    res.json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.rescheduleAppointment = async (req, res) => {
  try {
    const { date, time, reason } = req.body;
    
    // Both citizen and lawyer can potentially reschedule, need to check who is asking
    const query = { _id: req.params.id };
    if (req.user.role === 'lawyer') query.lawyerId = req.user.id;
    else query.citizenId = req.user.id;

    const appointment = await Appointment.findOne(query);
    if (!appointment) return res.status(404).json({ message: 'Not found or unauthorized' });

    appointment.preferredDate = date;
    appointment.preferredTime = time;
    appointment.status = 'Pending'; // Rescheduling resets it to pending
    if(req.user.role === 'lawyer') {
        appointment.notes = reason ? `Rescheduled by Lawyer. Reason: ${reason}` : 'Rescheduled by Lawyer';
    } else {
        appointment.purpose = reason ? `Rescheduled by Citizen. Reason: ${reason} - Original purpose: ${appointment.purpose}` : appointment.purpose;
    }

    await appointment.save();
    res.json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.completeAppointment = async (req, res) => {
  try {
    const { summary } = req.body;
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, lawyerId: req.user.id },
      { status: 'Completed', summary },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ message: 'Not found or unauthorized' });
    res.json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.cancelAppointment = async (req, res) => {
    try {
      const query = { _id: req.params.id, citizenId: req.user.id }; // Usually citizens cancel
      const appointment = await Appointment.findOneAndUpdate(
        query,
        { status: 'Cancelled' },
        { new: true }
      );
      if (!appointment) return res.status(404).json({ message: 'Not found or unauthorized' });
      res.json({ success: true, data: appointment });
    } catch (error) {
      res.status(500).json({ message: 'Server Error' });
    }
  };
