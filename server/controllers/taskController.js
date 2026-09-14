const Task = require('../models/Task');
const Case = require('../models/Case');
const notificationService = require('../services/notificationService');
const caseHealthService = require('../services/caseHealthService');

exports.createTask = async (req, res) => {
  try {
    const { title, description, caseId, priority, dueDate, assignedTo } = req.body;

    const legalCase = await Case.findById(caseId);
    if (!legalCase) return res.status(404).json({ success: false, message: 'Case not found' });

    // Validate authorization (user must be owner or assigned lawyer)
    if (legalCase.citizenOwner.toString() !== req.user.id && (!legalCase.assignedLawyer || legalCase.assignedLawyer.toString() !== req.user.id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to create tasks for this case' });
    }

    const task = await Task.create({
      title,
      description,
      caseId,
      priority,
      dueDate,
      assignedTo: assignedTo || req.user.id,
      createdBy: req.user.id
    });

    // Notify assigned user if it's someone else
    if (assignedTo && assignedTo !== req.user.id) {
      await notificationService.createNotification({
        userId: assignedTo,
        title: 'New Task Assigned',
        message: `You have been assigned a new task: ${title}`,
        type: 'TASK_ASSIGNED',
        relatedId: task._id,
        link: `/citizen/cases/${caseId}` // We will route lawyers similarly
      });
    }

    // Recalculate health
    await caseHealthService.calculateCaseHealth(caseId);

    res.status(201).json({ success: true, data: task });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error creating task' });
  }
};

exports.getTasksByCase = async (req, res) => {
  try {
    const tasks = await Task.find({ caseId: req.params.caseId })
      .populate('assignedTo', 'fullName email')
      .populate('createdBy', 'fullName')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user.id })
      .populate('caseId', 'title status')
      .sort({ dueDate: 1 });
    res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { status, title, description, priority, dueDate } = req.body;
    let task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    // Ensure authorized
    const legalCase = await Case.findById(task.caseId);
    if (legalCase.citizenOwner.toString() !== req.user.id && (!legalCase.assignedLawyer || legalCase.assignedLawyer.toString() !== req.user.id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this task' });
    }

    const previousStatus = task.status;

    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority) task.priority = priority;
    if (dueDate) task.dueDate = dueDate;
    if (status) {
      task.status = status;
      if (status === 'COMPLETED' && previousStatus !== 'COMPLETED') {
        task.completedDate = new Date();
      } else if (status !== 'COMPLETED') {
        task.completedDate = undefined;
      }
    }

    await task.save();
    
    // Recalculate case health if status changed
    if (status && status !== previousStatus) {
      await caseHealthService.calculateCaseHealth(task.caseId);
    }

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    // Only creator or owner can delete
    const legalCase = await Case.findById(task.caseId);
    if (task.createdBy.toString() !== req.user.id && legalCase.citizenOwner.toString() !== req.user.id && legalCase.assignedLawyer?.toString() !== req.user.id) {
       return res.status(403).json({ success: false, message: 'Not authorized to delete' });
    }

    await task.remove();
    await caseHealthService.calculateCaseHealth(task.caseId);

    res.status(200).json({ success: true, message: 'Task deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
