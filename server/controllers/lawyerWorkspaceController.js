const Case = require('../models/Case');
const User = require('../models/User');
const LawyerNote = require('../models/LawyerNote');
const HearingUpdate = require('../models/HearingUpdate');
const Appointment = require('../models/Appointment');
const LawyerAvailability = require('../models/LawyerAvailability');

// Helper to ensure user is a lawyer
const enforceLawyer = (req) => {
  if (req.user.role !== 'lawyer') {
    throw new Error('Unauthorized. Only lawyers can access this endpoint.');
  }
};

// 1. Dashboard Metrics
exports.getDashboard = async (req, res) => {
  try {
    enforceLawyer(req);
    const assignedMatters = await Case.find({ assignedLawyer: req.user.id });
    
    // Calculate metrics
    const activeMatters = assignedMatters.filter(m => m.status !== 'Closed').length;
    
    // Unique clients from matters
    const clientIds = [...new Set(assignedMatters.map(m => m.citizenOwner.toString()))];
    const activeClientsCount = clientIds.length;

    // Fetch real appointments
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const appointmentsToday = await Appointment.countDocuments({
      lawyerId: req.user.id,
      appointmentDate: { $gte: today, $lt: tomorrow },
      status: 'Accepted'
    });

    const pendingRequests = await Appointment.countDocuments({
      lawyerId: req.user.id,
      status: 'Pending'
    });

    // Recent Activity: recent appointments or hearing updates
    const recentAppointments = await Appointment.find({ lawyerId: req.user.id })
      .populate('citizenId', 'fullName')
      .sort({ createdAt: -1 })
      .limit(3);

    res.json({
      success: true,
      data: {
        activeMattersCount: activeMatters,
        activeClientsCount: activeClientsCount,
        totalMattersCount: assignedMatters.length,
        appointmentsToday,
        pendingRequests,
        recentActivity: recentAppointments.map(a => ({
          _id: a._id,
          type: 'Appointment',
          title: `Consultation request from ${a.citizenId?.fullName || 'Client'}`,
          status: a.status,
          date: a.createdAt
        }))
      }
    });
  } catch (error) {
    res.status(403).json({ message: error.message });
  }
};

// 2. Client Management
exports.getClients = async (req, res) => {
  try {
    enforceLawyer(req);
    // Find all matters assigned to this lawyer
    const matters = await Case.find({ assignedLawyer: req.user.id }).populate('citizenOwner', 'fullName email phone city');
    
    // Group matters by citizen
    const clientMap = new Map();
    matters.forEach(matter => {
      const citizen = matter.citizenOwner;
      if (!citizen) return;
      const citizenId = citizen._id.toString();
      
      if (!clientMap.has(citizenId)) {
        clientMap.set(citizenId, {
          _id: citizen._id,
          fullName: citizen.fullName,
          email: citizen.email,
          phone: citizen.phone,
          city: citizen.city,
          matterCount: 1,
          matters: [matter._id]
        });
      } else {
        const client = clientMap.get(citizenId);
        client.matterCount += 1;
        client.matters.push(matter._id);
      }
    });

    res.json({ success: true, data: Array.from(clientMap.values()) });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getClientDetails = async (req, res) => {
  try {
    enforceLawyer(req);
    const clientId = req.params.id;
    
    // Verify lawyer has matters with this client
    const matters = await Case.find({ 
      assignedLawyer: req.user.id,
      citizenOwner: clientId
    });

    if (matters.length === 0) {
      return res.status(403).json({ message: 'Not authorized to view this client.' });
    }

    const client = await User.findById(clientId).select('-password');
    
    res.json({ 
      success: true, 
      data: {
        client,
        assignedMatters: matters
      } 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// 3. Assigned Matters
exports.getAssignedMatters = async (req, res) => {
  try {
    enforceLawyer(req);
    const matters = await Case.find({ assignedLawyer: req.user.id })
      .populate('citizenOwner', 'fullName email')
      .sort({ updatedAt: -1 });
    res.json({ success: true, data: matters });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// 4. Notes CRUD
exports.getNotes = async (req, res) => {
  try {
    enforceLawyer(req);
    // Verify matter assignment
    const matter = await Case.findOne({ _id: req.params.id, assignedLawyer: req.user.id });
    if (!matter) return res.status(403).json({ message: 'Not authorized.' });

    const notes = await LawyerNote.find({ legalMatterId: req.params.id, lawyerId: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, data: notes });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.createNote = async (req, res) => {
  try {
    enforceLawyer(req);
    const matter = await Case.findOne({ _id: req.params.id, assignedLawyer: req.user.id });
    if (!matter) return res.status(403).json({ message: 'Not authorized.' });

    const { title, content, visibility } = req.body;
    const note = await LawyerNote.create({
      title,
      content,
      visibility,
      legalMatterId: req.params.id,
      lawyerId: req.user.id
    });

    res.status(201).json({ success: true, data: note });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.deleteNote = async (req, res) => {
  try {
    enforceLawyer(req);
    const note = await LawyerNote.findOneAndDelete({ 
      _id: req.params.noteId, 
      legalMatterId: req.params.id,
      lawyerId: req.user.id 
    });
    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.json({ success: true, message: 'Note deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// 5. Hearing Updates
exports.getHearingUpdates = async (req, res) => {
  try {
    const updates = await HearingUpdate.find({ legalMatterId: req.params.id }).sort({ date: -1 });
    res.json({ success: true, data: updates });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.createHearingUpdate = async (req, res) => {
  try {
    enforceLawyer(req);
    const matter = await Case.findOne({ _id: req.params.id, assignedLawyer: req.user.id });
    if (!matter) return res.status(403).json({ message: 'Not authorized.' });

    const { date, court, summary, nextHearingDate, status } = req.body;
    
    const update = await HearingUpdate.create({
      date, court, summary, nextHearingDate, status,
      legalMatterId: req.params.id,
      lawyerId: req.user.id
    });

    res.status(201).json({ success: true, data: update });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// 6. Lawyer Profile Edit
exports.updateProfile = async (req, res) => {
  try {
    enforceLawyer(req);
    const { bio, experienceYears, practiceAreas, languages, city, state, officeAddress, consultationFee, dateOfBirth, telegramChatId } = req.body;
    
    if (!dateOfBirth) {
      return res.status(400).json({ message: 'Date of Birth is compulsory.' });
    }

    // Ensure we don't overwrite read-only fields like barCouncilNumber or isVerified here
    const updateFields = {};
    if (bio !== undefined) updateFields.biography = bio;
    if (experienceYears !== undefined) updateFields.yearsOfExperience = experienceYears;
    if (practiceAreas !== undefined) updateFields.practiceAreas = practiceAreas;
    if (languages !== undefined) updateFields.languages = languages;
    if (city !== undefined) updateFields.city = city;
    if (state !== undefined) updateFields.state = state;
    if (officeAddress !== undefined) updateFields.officeAddress = officeAddress;
    if (consultationFee !== undefined) updateFields.consultationFee = consultationFee;
    if (dateOfBirth !== undefined) updateFields.dateOfBirth = dateOfBirth;
    if (telegramChatId !== undefined) updateFields.telegramChatId = telegramChatId;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updateFields },
      { new: true }
    ).select('-password');

    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getWorkload = async (req, res) => {
  try {
    const lawyerId = req.user.id;
    const now = new Date();

    const activeCasesCount = await Case.countDocuments({
      assignedLawyer: lawyerId,
      status: { $nin: ['Closed', 'Draft'] }
    });

    const pendingAppointmentsCount = await Appointment.countDocuments({
      lawyerId,
      status: 'Pending'
    });

    const upcomingHearingsCount = await HearingUpdate.countDocuments({
      lawyerId,
      status: 'Scheduled',
      date: { $gte: now }
    });

    res.json({
      success: true,
      data: {
        activeCases: activeCasesCount,
        pendingAppointments: pendingAppointmentsCount,
        upcomingHearings: upcomingHearingsCount
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getAvailability = async (req, res) => {
  try {
    const availability = await LawyerAvailability.find({ lawyerId: req.user.id });
    res.json({ success: true, data: availability });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.setAvailability = async (req, res) => {
  try {
    const schedules = req.body.availability || req.body.schedules;
    
    if (!schedules || !Array.isArray(schedules)) {
        return res.status(400).json({ message: 'Invalid availability data provided' });
    }

    // Simplest approach: wipe and rewrite for this lawyer
    await LawyerAvailability.deleteMany({ lawyerId: req.user.id });

    const newSchedules = schedules.map(s => ({
      ...s,
      lawyerId: req.user.id
    }));

    const result = await LawyerAvailability.insertMany(newSchedules);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};
