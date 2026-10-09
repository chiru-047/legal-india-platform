const Appointment = require('../models/Appointment');
const Case = require('../models/Case');
const User = require('../models/User');
const notificationService = require('../services/notificationService');
const auditLogService = require('../services/auditLogService');

const checkCalendarConstraints = (dateString, timeString) => {
  const reqDate = new Date(dateString);
  const dayOfWeekStr = reqDate.toLocaleDateString('en-US', { weekday: 'long' });

  if (dayOfWeekStr === 'Sunday') {
    return 'Appointments cannot be booked on Sundays.';
  }

  // Hardcoded India public holidays (MM-DD)
  const holidays = [
    '01-26', // Republic Day
    '08-15', // Independence Day
    '10-02', // Gandhi Jayanti
    '12-25', // Christmas
    '01-01'  // New Year
  ];
  
  const formattedDate = `${String(reqDate.getMonth() + 1).padStart(2, '0')}-${String(reqDate.getDate()).padStart(2, '0')}`;
  
  if (holidays.includes(formattedDate)) {
    return 'Appointments cannot be booked on public holidays.';
  }
  
  if (timeString) {
    if (timeString < '09:00' || timeString >= '19:00') {
      return 'Appointments cannot be booked between 7 PM and 9 AM.';
    }
  }
  
  return null;
};

exports.createAppointment = async (req, res) => {
  try {
    const { lawyerId, legalMatterId, appointmentType, meetingMode, preferredDate, preferredTime, purpose } = req.body;
    
    // Validate past dates (simple backend check)
    if (new Date(preferredDate) < new Date(new Date().setHours(0,0,0,0))) {
      return res.status(400).json({ message: 'Cannot book an appointment in the past.' });
    }

    const constraintError = checkCalendarConstraints(preferredDate, preferredTime);
    if (constraintError) {
      return res.status(400).json({ message: constraintError });
    }

    // Verify matter belongs to citizen
    const legalMatter = await Case.findOne({ _id: legalMatterId, citizenOwner: req.user.id });
    if (!legalMatter) {
      return res.status(403).json({ message: 'Legal matter not found or unauthorized.' });
    }

    // Check lawyer availability (Feature Group 9 & 8)
    const LawyerAvailability = require('../models/LawyerAvailability');
    const dayOfWeek = new Date(preferredDate).toLocaleDateString('en-US', { weekday: 'long' });
    
    const availability = await LawyerAvailability.findOne({ lawyerId, dayOfWeek, isAvailable: true });
    if (availability) {
      // Check time boundaries (simple string comparison for HH:MM works if format is strict 24h)
      if (preferredTime < availability.startTime || preferredTime > availability.endTime) {
        return res.status(400).json({ message: 'Lawyer is not available at the preferred time.' });
      }
    } else {
      // If no explicit availability set, we might allow it depending on business logic.
      // Let's assume strict mode: must have availability set.
      const anyAvailability = await LawyerAvailability.countDocuments({ lawyerId });
      if (anyAvailability > 0) {
        return res.status(400).json({ message: 'Lawyer is not available on this day.' });
      }
    }

    // Check overlapping accepted appointments
    const overlapping = await Appointment.findOne({
      lawyerId,
      status: 'Accepted',
      confirmedDate: new Date(preferredDate),
      confirmedTime: preferredTime
    });

    if (overlapping) {
      return res.status(400).json({ message: 'Lawyer already has an appointment at this time.' });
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

    const lawyerUser = await User.findById(lawyerId);
    const citizenUser = await User.findById(req.user.id);

    // Notify Lawyer
    await notificationService.createNotification({
      recipient: lawyerId,
      type: 'NEW_APPOINTMENT_REQUEST',
      message: `You have a new consultation request from ${citizenUser.fullName} for ${new Date(preferredDate).toLocaleDateString()} at ${preferredTime}. Purpose: ${purpose}`,
      referenceId: appointment._id,
      referenceModel: 'Appointment'
    });

    // Notify Citizen
    await notificationService.createNotification({
      recipient: req.user.id,
      type: 'SYSTEM_ALERT',
      message: `Your consultation request for ${new Date(preferredDate).toLocaleDateString()} at ${preferredTime} has been sent to Advocate ${lawyerUser.fullName}.`,
      referenceId: appointment._id,
      referenceModel: 'Appointment'
    });

    if (legalMatterId) {
      await auditLogService.logEvent({
        userId: req.user.id,
        role: req.user.role,
        action: 'APPOINTMENT_REQUESTED',
        legalMatterId,
        details: `Requested appointment with ${lawyerUser.fullName} for ${new Date(preferredDate).toLocaleDateString()}`
      });
    }

    res.status(201).json({ success: true, appointment });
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
    
    if (confirmedDate) {
      const constraintError = checkCalendarConstraints(confirmedDate, confirmedTime);
      if (constraintError) {
        return res.status(400).json({ message: constraintError });
      }
    }

    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, lawyerId: req.user.id },
      { status: 'Accepted', confirmedDate, confirmedTime, notes },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ message: 'Not found or unauthorized' });

    // Automatically ensure the matter is assigned to this lawyer if it wasn't already (optional business logic)
    await Case.findByIdAndUpdate(appointment.legalMatterId, { assignedLawyer: req.user.id });

    const lawyerUser = await User.findById(req.user.id);
    // Notify Citizen
    await notificationService.createNotification({
      recipient: appointment.citizenId,
      type: 'APPOINTMENT_UPDATE',
      message: `Advocate ${lawyerUser.fullName} has accepted your appointment for ${new Date(confirmedDate).toLocaleDateString()} at ${confirmedTime}. Notes: ${notes || 'None'}`,
      referenceId: appointment._id
    });

    if (appointment.legalMatterId) {
      await auditLogService.logEvent({
        userId: req.user.id,
        role: req.user.role,
        action: 'APPOINTMENT_ACCEPTED',
        legalMatterId: appointment.legalMatterId,
        details: `Appointment accepted for ${new Date(confirmedDate).toLocaleDateString()} at ${confirmedTime}`
      });
    }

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

    const lawyerUser = await User.findById(req.user.id);
    // Notify Citizen
    await notificationService.createNotification({
      recipient: appointment.citizenId,
      type: 'APPOINTMENT_UPDATE',
      message: `Advocate ${lawyerUser.fullName} has declined your appointment request. Reason: ${rejectionReason}`,
      referenceId: appointment._id
    });

    if (appointment.legalMatterId) {
      await auditLogService.logEvent({
        userId: req.user.id,
        role: req.user.role,
        action: 'APPOINTMENT_REJECTED',
        legalMatterId: appointment.legalMatterId,
        details: `Appointment rejected. Reason: ${rejectionReason}`
      });
    }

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
    let notifyRecipient = null;
    let notifyMessage = '';
    
    const actor = await User.findById(req.user.id);

    if(req.user.role === 'lawyer') {
        appointment.notes = reason ? `Rescheduled by Lawyer. Reason: ${reason}` : 'Rescheduled by Lawyer';
        notifyRecipient = appointment.citizenId;
        notifyMessage = `Advocate ${actor.fullName} has requested to reschedule your appointment to ${new Date(date).toLocaleDateString()} ${time}. Reason: ${reason || 'None provided'}`;
    } else {
        appointment.purpose = reason ? `Rescheduled by Citizen. Reason: ${reason} - Original purpose: ${appointment.purpose}` : appointment.purpose;
        notifyRecipient = appointment.lawyerId;
        notifyMessage = `Your client, ${actor.fullName}, requested to reschedule the appointment to ${new Date(date).toLocaleDateString()} ${time}. Reason: ${reason || 'None provided'}`;
    }

    await appointment.save();
    
    await notificationService.createNotification({
      recipient: notifyRecipient,
      type: 'APPOINTMENT_UPDATE',
      message: notifyMessage,
      referenceId: appointment._id
    });

    if (appointment.legalMatterId) {
      await auditLogService.logEvent({
        userId: req.user.id,
        role: req.user.role,
        action: 'APPOINTMENT_RESCHEDULED',
        legalMatterId: appointment.legalMatterId,
        details: notifyMessage
      });
    }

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

    if (appointment.legalMatterId) {
      await auditLogService.logEvent({
        userId: req.user.id,
        role: req.user.role,
        action: 'APPOINTMENT_COMPLETED',
        legalMatterId: appointment.legalMatterId,
        details: `Appointment completed. Summary: ${summary || 'None'}`
      });
    }

    res.json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

  exports.cancelAppointment = async (req, res) => {
    try {
      const { reason } = req.body;
      const query = { _id: req.params.id, citizenId: req.user.id }; // Usually citizens cancel
      
      // Enforce 24 hour cancellation rule (Feature Group 9)
      const appointmentToCheck = await Appointment.findOne(query);
      if (!appointmentToCheck) return res.status(404).json({ message: 'Not found or unauthorized' });

      if (appointmentToCheck.status === 'Accepted') {
        const appointmentDate = new Date(appointmentToCheck.confirmedDate);
        // Ensure time is somewhat factored in, but we can do a simple day difference for now.
        const now = new Date();
        const diffMs = appointmentDate - now;
        if (diffMs > 0 && diffMs < 24 * 60 * 60 * 1000) {
          return res.status(400).json({ message: 'Appointments cannot be cancelled within 24 hours of the scheduled time. Please contact the lawyer directly.' });
        }
      }

      const appointment = await Appointment.findOneAndUpdate(
        query,
        { status: 'Cancelled', rejectionReason: reason || 'Cancelled by citizen' },
        { new: true }
      );

      const actor = await User.findById(req.user.id);
      await notificationService.createNotification({
        recipient: appointment.lawyerId,
        type: 'APPOINTMENT_UPDATE',
        message: `The appointment scheduled for ${new Date(appointment.confirmedDate || appointment.preferredDate).toLocaleDateString()} was cancelled by ${actor.fullName}. Reason: ${reason || 'None provided'}.`,
        referenceId: appointment._id
      });

      if (appointment.legalMatterId) {
        await auditLogService.logEvent({
          userId: req.user.id,
          role: req.user.role,
          action: 'APPOINTMENT_CANCELLED',
          legalMatterId: appointment.legalMatterId,
          details: `Appointment cancelled by ${actor.fullName}. Reason: ${reason || 'None provided'}`
        });
      }

      res.json({ success: true, data: appointment });
    } catch (error) {
      res.status(500).json({ message: 'Server Error' });
    }
  };
