const HearingUpdate = require('../models/HearingUpdate');
const caseWorkflowService = require('./caseWorkflowService');
const notificationService = require('./notificationService');
const Case = require('../models/Case');

class HearingService {
  async createHearing(data, userId, userRole) {
    const hearing = await HearingUpdate.create(data);
    
    // Log Activity
    await caseWorkflowService.logActivity(
      hearing.legalMatterId, 
      userId, 
      userRole, 
      'HEARING_SCHEDULED', 
      `Hearing scheduled on ${new Date(hearing.date).toLocaleDateString()} at ${hearing.court}`
    );

    // Recalculate priority
    await caseWorkflowService.recalculatePriority(hearing.legalMatterId);

    // Fetch case to get citizen ID
    const legalCase = await Case.findById(hearing.legalMatterId);

    // Notify Citizen
    if (hearing.citizenVisibility) {
      await notificationService.createNotification({
        recipient: legalCase.citizenOwner,
        type: 'HEARING_UPDATE',
        message: `A new hearing has been scheduled for your matter "${legalCase.title}" on ${new Date(hearing.date).toLocaleDateString()}`,
        referenceId: hearing.legalMatterId
      });
    }

    return hearing;
  }

  async updateHearing(hearingId, updates, userId, userRole) {
    const hearing = await HearingUpdate.findByIdAndUpdate(hearingId, updates, { new: true });
    if (!hearing) throw new Error('Hearing not found');

    let action = 'HEARING_UPDATED';
    let msg = `Hearing updated.`;

    if (updates.status === 'Completed') {
      action = 'HEARING_COMPLETED';
      msg = `Hearing completed on ${new Date(hearing.date).toLocaleDateString()}`;
    } else if (updates.status === 'Adjourned') {
      action = 'HEARING_ADJOURNED';
      msg = `Hearing adjourned on ${new Date(hearing.date).toLocaleDateString()}`;
    }

    await caseWorkflowService.logActivity(hearing.legalMatterId, userId, userRole, action, msg);
    await caseWorkflowService.recalculatePriority(hearing.legalMatterId);

    return hearing;
  }
}

module.exports = new HearingService();
