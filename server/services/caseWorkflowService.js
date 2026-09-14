const Case = require('../models/Case');
const AuditLog = require('../models/AuditLog');
const CaseChecklistItem = require('../models/CaseChecklistItem');
const HearingUpdate = require('../models/HearingUpdate');

// Allowed status transitions (From -> To)
const ALLOWED_TRANSITIONS = {
  'Draft': ['Filed', 'Closed'],
  'Filed': ['Under Review', 'Hearing Scheduled', 'Closed'],
  'Under Review': ['Hearing Scheduled', 'Closed'],
  'Hearing Scheduled': ['Hearing Completed', 'Adjourned', 'Cancelled', 'Closed'],
  'Hearing Completed': ['Hearing Scheduled', 'Order Awaited', 'Order Issued', 'Closed'],
  'Order Awaited': ['Order Issued', 'Closed'],
  'Order Issued': ['Closed'],
  'Closed': []
};

class CaseWorkflowService {
  
  // Transition a case status securely
  async transitionStatus(caseId, newStatus, userId, userRole, details = '') {
    const legalCase = await Case.findById(caseId);
    if (!legalCase) throw new Error('Case not found');

    const currentStatus = legalCase.status;

    // Validate transition
    if (currentStatus !== newStatus && !ALLOWED_TRANSITIONS[currentStatus]?.includes(newStatus)) {
      throw new Error(`Invalid status transition from ${currentStatus} to ${newStatus}`);
    }

    legalCase.status = newStatus;
    await legalCase.save();

    // Log Activity
    await AuditLog.create({
      userId,
      role: userRole,
      action: 'STATUS_CHANGED',
      legalMatterId: caseId,
      details: `Status changed from ${currentStatus} to ${newStatus}. ${details}`
    });

    // Recalculate priority based on new status
    await this.recalculatePriority(caseId);

    return legalCase;
  }

  // Deterministic Priority Engine
  async recalculatePriority(caseId) {
    const legalCase = await Case.findById(caseId);
    if (!legalCase) return;

    let score = 0;
    const reasons = [];
    const now = new Date();

    // 1. Status Factor
    if (legalCase.status === 'Draft' || legalCase.status === 'Closed') {
      score = 0; // Draft and closed are always low priority
      reasons.push(`Case is ${legalCase.status}.`);
    } else {
      // Base score for active cases
      score += 20; 

      // 2. Deadlines (Max 40 points)
      let pendingDeadlines = legalCase.deadlines.filter(d => d.status === 'Pending');
      let criticalDeadline = false;
      let missedDeadline = false;

      for (const d of pendingDeadlines) {
        const timeDiff = d.date.getTime() - now.getTime();
        const daysDiff = timeDiff / (1000 * 3600 * 24);

        if (daysDiff < 0) {
          missedDeadline = true;
        } else if (daysDiff <= 3) {
          criticalDeadline = true;
        }
      }

      if (missedDeadline) {
        score += 40;
        reasons.push("Has missed deadlines.");
      } else if (criticalDeadline) {
        score += 30;
        reasons.push("Has deadlines within 3 days.");
      } else if (pendingDeadlines.length > 0) {
        score += 10;
        reasons.push("Has upcoming deadlines.");
      }

      // 3. Hearings (Max 30 points)
      const upcomingHearings = await HearingUpdate.find({
        legalMatterId: caseId,
        status: 'Scheduled',
        date: { $gte: now }
      }).sort({ date: 1 });

      if (upcomingHearings.length > 0) {
        const nextHearing = upcomingHearings[0];
        const timeDiff = nextHearing.date.getTime() - now.getTime();
        const daysDiff = timeDiff / (1000 * 3600 * 24);

        if (daysDiff <= 7) {
          score += 30;
          reasons.push("Hearing coming up within 7 days.");
        } else {
          score += 15;
          reasons.push("Has future hearings scheduled.");
        }
      }

      // 4. Evidence Checklist (Max 10 points)
      const checklist = await CaseChecklistItem.find({ legalMatterId: caseId });
      if (checklist.length > 0) {
        const incomplete = checklist.filter(item => !item.isCompleted);
        if (incomplete.length > 0) {
          score += 10;
          reasons.push(`${incomplete.length} required checklist items missing.`);
        }
      }
    }

    // Determine final Priority string based on Score
    let priorityString = 'LOW';
    if (score >= 80) priorityString = 'CRITICAL';
    else if (score >= 50) priorityString = 'HIGH';
    else if (score >= 30) priorityString = 'MEDIUM';

    legalCase.priorityScore = score;
    legalCase.priority = priorityString;
    legalCase.priorityReasons = reasons;

    await legalCase.save();
    return { score, priority: priorityString, reasons };
  }

  // Create general activity log
  async logActivity(caseId, userId, role, action, details) {
    return await AuditLog.create({
      userId,
      role,
      action,
      legalMatterId: caseId,
      details
    });
  }
}

module.exports = new CaseWorkflowService();
