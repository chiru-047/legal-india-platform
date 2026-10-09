const Notification = require('../models/Notification');

class NotificationService {
  async createNotification({ recipient, type, message, referenceId, customHtml }) {
    try {
      const notification = new Notification({
        recipient,
        type,
        message,
        referenceId
      });
      await notification.save();
      
      // Hook: Automatically send Email and WhatsApp for any generated notification
      try {
        const User = require('../models/User');
        const communicationService = require('./communicationService');
        const user = await User.findById(recipient);
        
        if (user && user.email) {
          const subject = this.getSubjectForType(type);
          const html = customHtml || this.generateHtmlTemplate(type, message, user.fullName);
          
          // Fire and forget (don't block the API response)
          communicationService.sendEmail(user.email, subject, message, html).catch(e => console.error('Email Hook Error:', e));
          
          if (user.phone) {
             communicationService.sendWhatsApp(user.phone, message).catch(e => console.error('WhatsApp Hook Error:', e));
          }
        }
      } catch (hookError) {
        console.error('Error in Notification Dispatch Hook:', hookError);
      }

      // In a real-time app, we'd emit via Socket.io here.
      return notification;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  getSubjectForType(type) {
    const subjects = {
      'APPOINTMENT_REQUEST': 'New Consultation Request',
      'APPOINTMENT_UPDATE': 'Consultation Status Updated',
      'APPOINTMENT_REMINDER': 'Upcoming Consultation Reminder',
      'DEADLINE_ALERT': 'Important Legal Deadline Approaching',
      'CASE_UPDATE': 'Update on your Legal Matter',
      'DOCUMENT_SHARED': 'New Document Shared with You',
      'DOCUMENT_VIEWED': 'Document Accessed Notification',
      'MESSAGE_RECEIVED': 'New Message Received'
    };
    return subjects[type] || 'New Notification from Legal India';
  }

  generateHtmlTemplate(type, message, recipientName) {
    let icon = '🔔';
    let color = '#2563eb';
    
    if (type.includes('APPOINTMENT')) { icon = '📅'; color = '#1a365d'; }
    if (type.includes('DEADLINE')) { icon = '⚠️'; color = '#dc2626'; }
    if (type.includes('DOCUMENT')) { icon = '📄'; color = '#059669'; }
    if (type.includes('MESSAGE')) { icon = '💬'; color = '#7c3aed'; }
    if (type === 'DOCUMENT_VIEWED') { icon = '👀'; color = '#3b82f6'; }

    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #eaeaea; border-radius: 8px; overflow: hidden;">
        <div style="background-color: ${color}; color: white; padding: 20px; text-align: center;">
          <h2 style="margin: 0;">${icon} ${this.getSubjectForType(type)}</h2>
        </div>
        <div style="padding: 30px; background-color: #f9fafb;">
          <p style="font-size: 16px; color: #374151;">Hello <strong>${recipientName || 'User'}</strong>,</p>
          
          <div style="background-color: white; border-left: 4px solid ${color}; padding: 15px; margin: 20px 0; border-radius: 4px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            <p style="margin: 5px 0; font-size: 15px; color: #1f2937;">${message}</p>
          </div>
          
          <p style="font-size: 14px; color: #6b7280; text-align: center; margin-top: 30px;">
            To view more details or take action, please log in to your Legal India dashboard.
          </p>
        </div>
      </div>
    `;
  }

  async getUserNotifications(userId) {
    try {
      return await Notification.find({ recipient: userId }).sort({ createdAt: -1 }).limit(50);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  }

  async markAsRead(notificationId, userId) {
    try {
      const notification = await Notification.findOneAndUpdate(
        { _id: notificationId, recipient: userId },
        { isRead: true },
        { new: true }
      );
      return notification;
    } catch (error) {
      console.error('Error marking notification read:', error);
      throw error;
    }
  }
}

module.exports = new NotificationService();
