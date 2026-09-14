const Case = require('../models/Case');
const Task = require('../models/Task');
const DocumentRequest = require('../models/DocumentRequest');
const HearingUpdate = require('../models/HearingUpdate');
const Document = require('../models/Document');

exports.calculateCaseHealth = async (caseId) => {
  try {
    const legalCase = await Case.findById(caseId);
    if (!legalCase) throw new Error('Case not found');

    const tasks = await Task.find({ caseId });
    const documentRequests = await DocumentRequest.find({ caseId });
    const hearings = await HearingUpdate.find({ legalMatterId: caseId });
    const documents = await Document.find({ caseId });

    let healthScore = 100;
    let reasons = [];

    // 1. Task Completion
    const overdueTasks = tasks.filter(t => t.status === 'OVERDUE' || (t.dueDate && t.dueDate < new Date() && t.status !== 'COMPLETED'));
    if (overdueTasks.length > 0) {
      healthScore -= overdueTasks.length * 10;
      reasons.push(`${overdueTasks.length} task(s) overdue.`);
    }

    // 2. Document completeness
    const pendingRequests = documentRequests.filter(r => ['PENDING', 'OVERDUE'].includes(r.status));
    if (pendingRequests.length > 0) {
      healthScore -= pendingRequests.length * 15;
      reasons.push(`${pendingRequests.length} pending document request(s).`);
    }

    // 3. Approaching Deadlines
    const approachingDeadlines = legalCase.deadlines.filter(d => 
      d.status !== 'Completed' && 
      d.date > new Date() && 
      (new Date(d.date) - new Date()) / (1000 * 60 * 60 * 24) < 3 // Less than 3 days
    );
    if (approachingDeadlines.length > 0) {
      healthScore -= approachingDeadlines.length * 10;
      reasons.push(`${approachingDeadlines.length} deadline(s) approaching in less than 3 days.`);
    }

    // 4. Overdue Deadlines
    const overdueDeadlines = legalCase.deadlines.filter(d => 
      d.status !== 'Completed' && 
      d.date < new Date()
    );
    if (overdueDeadlines.length > 0) {
      healthScore -= overdueDeadlines.length * 20;
      reasons.push(`${overdueDeadlines.length} deadline(s) overdue.`);
    }

    // Calculate overall status based on score
    let healthStatus = 'ON_TRACK';
    if (healthScore < 40) {
      healthStatus = 'CRITICAL';
    } else if (healthScore < 70) {
      healthStatus = 'AT_RISK';
    } else if (healthScore < 90) {
      healthStatus = 'NEEDS_ATTENTION';
    }

    // Update the database
    legalCase.healthStatus = healthStatus;
    // Keep score capped between 0 and 100
    const finalScore = Math.max(0, Math.min(100, healthScore));
    
    // Save progress based on status
    let progressPercentage = 10;
    if (legalCase.status === 'Filed') progressPercentage = 30;
    if (legalCase.status === 'Under Review') progressPercentage = 50;
    if (legalCase.status === 'Hearing Scheduled') progressPercentage = 70;
    if (legalCase.status === 'Hearing Completed') progressPercentage = 80;
    if (legalCase.status === 'Order Awaited') progressPercentage = 90;
    if (legalCase.status === 'Closed') progressPercentage = 100;
    
    legalCase.progressPercentage = progressPercentage;

    await legalCase.save();

    return {
      healthStatus,
      healthScore: finalScore,
      reasons: reasons.length > 0 ? reasons : ['Case is proceeding on track with no pending critical issues.'],
      metrics: {
        totalTasks: tasks.length,
        completedTasks: tasks.filter(t => t.status === 'COMPLETED').length,
        totalDocuments: documents.length,
        pendingRequests: pendingRequests.length,
        upcomingHearings: hearings.filter(h => h.hearingDate > new Date()).length
      }
    };
  } catch (error) {
    console.error('Error calculating case health:', error);
    throw error;
  }
};
