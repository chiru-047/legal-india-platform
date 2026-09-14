const cron = require('node-cron');
const Appointment = require('../models/Appointment');
const Case = require('../models/Case');
const Reminder = require('../models/Reminder');
const notificationService = require('./notificationService');
const communicationService = require('./communicationService');

class ReminderEngine {
  constructor() {
    this.cronTask = null;
  }

  start() {
    console.log('Starting Reminder Engine Cron Job...');
    // Run every hour at minute 0
    this.cronTask = cron.schedule('0 * * * *', () => {
      this.checkUpcomingAppointments();
      this.checkUpcomingDeadlines();
      this.checkUpcomingHearings();
    });
    
    // Also run it immediately on startup
    this.checkUpcomingAppointments();
    this.checkUpcomingDeadlines();
    this.checkUpcomingHearings();
  }

  stop() {
    if (this.cronTask) {
      this.cronTask.stop();
      console.log('Reminder Engine stopped.');
    }
  }

  async checkUpcomingAppointments() {
    console.log('Checking for upcoming appointments to send reminders...');
    try {
      const now = new Date();
      // Look 24 hours ahead, plus a small buffer to catch ones that fall exactly in this hour
      const next24HoursStart = new Date(now.getTime() + (23 * 60 * 60 * 1000));
      const next24HoursEnd = new Date(now.getTime() + (25 * 60 * 60 * 1000));

      const upcomingAppointments = await Appointment.find({
        status: 'Accepted',
        confirmedDate: { $gte: next24HoursStart, $lte: next24HoursEnd }
      }).populate('citizenId lawyerId');

      for (const appointment of upcomingAppointments) {
        // Check if reminder already sent
        const existingReminder = await Reminder.findOne({
          referenceId: appointment._id,
          type: '24H_APPOINTMENT',
          status: 'SENT'
        });

        if (!existingReminder) {
          const reminderMessage = `Reminder: You have a ${appointment.appointmentType} tomorrow at ${appointment.confirmedTime || appointment.preferredTime}.`;
          
          const getHtmlTemplate = (recipientName, otherRole, otherName) => `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #eaeaea; border-radius: 8px; overflow: hidden;">
              <div style="background-color: #1a365d; color: white; padding: 20px; text-align: center;">
                <h2 style="margin: 0;">📅 Upcoming Consultation Reminder</h2>
              </div>
              <div style="padding: 30px; background-color: #f9fafb;">
                <p style="font-size: 16px; color: #374151;">Hello <strong>${recipientName}</strong>,</p>
                <p style="font-size: 16px; color: #374151;">This is a friendly reminder that you have a scheduled <strong>${appointment.appointmentType}</strong> tomorrow.</p>
                
                <div style="background-color: white; border-left: 4px solid #2563eb; padding: 15px; margin: 20px 0; border-radius: 4px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                  <p style="margin: 5px 0;"><strong>🕒 Time:</strong> ${appointment.confirmedTime || appointment.preferredTime}</p>
                  <p style="margin: 5px 0;"><strong>💻 Mode:</strong> ${appointment.meetingMode}</p>
                  <p style="margin: 5px 0;"><strong>👤 With ${otherRole}:</strong> ${otherName}</p>
                  <p style="margin: 5px 0;"><strong>📝 Purpose:</strong> ${appointment.purpose}</p>
                </div>
                
                <p style="font-size: 14px; color: #6b7280; text-align: center; margin-top: 30px;">
                  Please ensure you are ready 5 minutes before the scheduled time. If you need to reschedule, please access your Legal India dashboard immediately.
                </p>
              </div>
            </div>
          `;

          // Send to citizen
          if (appointment.citizenId) {
            const html = getHtmlTemplate(appointment.citizenId.fullName || 'Citizen', 'Lawyer', appointment.lawyerId ? appointment.lawyerId.fullName : 'Your Lawyer');
            await notificationService.createNotification({
              recipient: appointment.citizenId._id,
              type: 'APPOINTMENT_REMINDER',
              message: reminderMessage,
              referenceId: appointment._id,
              customHtml: html
            });
          }

          // Send to lawyer
          if (appointment.lawyerId) {
            const html = getHtmlTemplate(appointment.lawyerId.fullName || 'Advocate', 'Client', appointment.citizenId ? appointment.citizenId.fullName : 'Your Client');
            await notificationService.createNotification({
              recipient: appointment.lawyerId._id,
              type: 'APPOINTMENT_REMINDER',
              message: reminderMessage,
              referenceId: appointment._id,
              customHtml: html
            });
          }

          // Record reminder
          await Reminder.create({
            referenceId: appointment._id,
            referenceModel: 'Appointment',
            type: '24H_APPOINTMENT',
            scheduledFor: appointment.confirmedDate,
            status: 'SENT'
          });
        }
      }
    } catch (error) {
      console.error('Error running checkUpcomingAppointments:', error);
    }
  }

  async checkUpcomingDeadlines() {
    console.log('Checking for upcoming case deadlines...');
    try {
      const now = new Date();
      const next24HoursStart = new Date(now.getTime() + (23 * 60 * 60 * 1000));
      const next24HoursEnd = new Date(now.getTime() + (25 * 60 * 60 * 1000));

      const casesWithUpcomingDeadlines = await Case.find({
        'deadlines.date': { $gte: next24HoursStart, $lte: next24HoursEnd },
        'deadlines.status': 'Pending'
      }).populate('citizenOwner assignedLawyer');

      for (const legalCase of casesWithUpcomingDeadlines) {
        for (const deadline of legalCase.deadlines) {
          if (deadline.status === 'Pending' && deadline.date >= next24HoursStart && deadline.date <= next24HoursEnd) {
            
            // Check if reminder sent
            const existingReminder = await Reminder.findOne({
              referenceId: legalCase._id,
              type: 'DEADLINE',
              status: 'SENT'
            });

            if (!existingReminder) {
               const deadlineMessage = `Deadline Approaching: "${deadline.title}" on ${deadline.date.toLocaleDateString()} for matter ${legalCase.title}.`;

               // Send to citizen
               await notificationService.createNotification({
                 recipient: legalCase.citizenOwner._id,
                 type: 'DEADLINE_ALERT',
                 message: deadlineMessage,
                 referenceId: legalCase._id
               });
               
               await communicationService.sendEmail(legalCase.citizenOwner.email, "Upcoming Legal Deadline", deadlineMessage);
               await communicationService.sendWhatsApp(legalCase.citizenOwner.phone, deadlineMessage);

               // Send to lawyer if assigned
               if (legalCase.assignedLawyer) {
                 await notificationService.createNotification({
                   recipient: legalCase.assignedLawyer._id,
                   type: 'DEADLINE_ALERT',
                   message: deadlineMessage,
                   referenceId: legalCase._id
                 });
                 
                 await communicationService.sendEmail(legalCase.assignedLawyer.email, "Upcoming Legal Deadline", deadlineMessage);
                 await communicationService.sendWhatsApp(legalCase.assignedLawyer.phone, deadlineMessage);
               }

               await Reminder.create({
                 referenceId: legalCase._id,
                 referenceModel: 'Case',
                 type: 'DEADLINE',
                 scheduledFor: deadline.date,
                 status: 'SENT'
               });
            }
          }
        }
      }
    } catch (error) {
      console.error('Error running checkUpcomingDeadlines:', error);
    }
  }

  async checkUpcomingHearings() {
    console.log('Checking for upcoming hearings to send reminders...');
    try {
      const now = new Date();
      const next24HoursStart = new Date(now.getTime() + (23 * 60 * 60 * 1000));
      const next24HoursEnd = new Date(now.getTime() + (25 * 60 * 60 * 1000));

      // Note: the HearingUpdate model requires populate
      const upcomingHearings = await require('../models/HearingUpdate').find({
        status: 'Scheduled',
        date: { $gte: next24HoursStart, $lte: next24HoursEnd }
      }).populate({
        path: 'legalMatterId',
        populate: { path: 'citizenOwner assignedLawyer' }
      });

      for (const hearing of upcomingHearings) {
        // Check if reminder already sent
        const existingReminder = await Reminder.findOne({
          referenceId: hearing._id,
          type: '24H_HEARING',
          status: 'SENT'
        });

        if (!existingReminder) {
          const reminderMessage = `Reminder: You have a Court Hearing tomorrow at ${hearing.court} for matter ${hearing.legalMatterId.title}.`;
          
          // Send to citizen if visible
          if (hearing.citizenVisibility) {
            await notificationService.createNotification({
              recipient: hearing.legalMatterId.citizenOwner._id,
              type: 'HEARING_REMINDER',
              message: reminderMessage,
              referenceId: hearing.legalMatterId._id
            });
            await communicationService.sendEmail(hearing.legalMatterId.citizenOwner.email, "Upcoming Court Hearing", reminderMessage);
          }

          // Send to lawyer
          if (hearing.legalMatterId.assignedLawyer) {
            await notificationService.createNotification({
              recipient: hearing.legalMatterId.assignedLawyer._id,
              type: 'HEARING_REMINDER',
              message: reminderMessage,
              referenceId: hearing.legalMatterId._id
            });
            await communicationService.sendEmail(hearing.legalMatterId.assignedLawyer.email, "Upcoming Court Hearing", reminderMessage);
          }

          // Record reminder
          await Reminder.create({
            referenceId: hearing._id,
            referenceModel: 'HearingUpdate',
            type: '24H_HEARING',
            scheduledFor: hearing.date,
            status: 'SENT'
          });
        }
      }
    } catch (error) {
      console.error('Error running checkUpcomingHearings:', error);
    }
  }
}

module.exports = new ReminderEngine();
