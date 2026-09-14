const Case = require('../models/Case');
const HearingUpdate = require('../models/HearingUpdate');
const Appointment = require('../models/Appointment');

class CalendarService {
  async getUserCalendarEvents(userId, role, startDate, endDate) {
    const events = [];

    // Query filters
    const caseFilter = role === 'lawyer' ? { assignedLawyer: userId } : { citizenOwner: userId };
    const appointmentFilter = role === 'lawyer' ? { lawyerId: userId } : { citizenId: userId };
    const hearingFilter = role === 'lawyer' ? { lawyerId: userId } : {};

    // 1. Fetch Appointments
    const appointments = await Appointment.find({
      ...appointmentFilter,
      status: { $in: ['Pending', 'Accepted', 'Completed'] },
      $or: [
        { confirmedDate: { $gte: startDate, $lte: endDate } },
        { preferredDate: { $gte: startDate, $lte: endDate }, status: 'Pending' }
      ]
    }).populate('citizenId lawyerId', 'fullName');

    appointments.forEach(apt => {
      events.push({
        id: `apt_${apt._id}`,
        title: `${apt.status === 'Pending' ? '[Requested] ' : ''}Appointment w/ ${role === 'lawyer' ? apt.citizenId?.fullName : apt.lawyerId?.fullName}`,
        date: apt.confirmedDate || apt.preferredDate,
        time: apt.confirmedTime || apt.preferredTime,
        type: 'APPOINTMENT',
        priority: 'MEDIUM',
        referenceId: apt._id
      });
    });

    // 2. Fetch Hearings
    const hearings = await HearingUpdate.find({
      ...hearingFilter,
      date: { $gte: startDate, $lte: endDate }
    }).populate('legalMatterId', 'title citizenOwner');

    hearings.forEach(hearing => {
      // If citizen, only show visible hearings for their own cases
      if (role === 'citizen') {
        if (!hearing.citizenVisibility) return;
        if (hearing.legalMatterId.citizenOwner.toString() !== userId.toString()) return;
      }

      events.push({
        id: `hrg_${hearing._id}`,
        title: `Hearing: ${hearing.court}`,
        date: hearing.date,
        time: hearing.time,
        type: 'HEARING',
        priority: 'CRITICAL',
        referenceId: hearing.legalMatterId._id
      });
    });

    // 3. Fetch Case Deadlines
    const cases = await Case.find(caseFilter);
    cases.forEach(c => {
      c.deadlines.forEach(d => {
        if (d.date >= startDate && d.date <= endDate) {
          events.push({
            id: `dln_${d._id}`,
            title: `Deadline: ${d.title}`,
            date: d.date,
            type: 'DEADLINE',
            status: d.status,
            priority: d.status === 'Pending' ? 'HIGH' : 'LOW',
            referenceId: c._id
          });
        }
      });
    });

    // Sort chronologically
    events.sort((a, b) => new Date(a.date) - new Date(b.date));
    return events;
  }
}

module.exports = new CalendarService();
