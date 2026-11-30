import Task from '../models/Task.js';
import User from '../models/User.js';
import { createNotification } from '../utils/notify.js';
import { buildEmailTemplate, sendEmail } from '../utils/sendEmail.js';

// GET /api/tasks (Admin sees all; Team sees assigned)
export const getTasks = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { assignedTo: req.user._id };
    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name email teamTitle')
      .populate('assignedBy', 'name')
      .populate('clientId', 'name email businessName')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, tasks });
  } catch (error) {
    next(error);
  }
};

// POST /api/tasks (Admin)
export const createTask = async (req, res, next) => {
  try {
    const task = await Task.create({
      ...req.body,
      assignedBy: req.user._id,
    });

    const assignee = await User.findById(req.body.assignedTo);
    if (assignee) {
      await createNotification(assignee._id, {
        title: 'New Task Assigned',
        message: `You have been assigned "${task.title}" (Priority: ${task.priority}).`,
        type: 'task',
      });
      const html = buildEmailTemplate({
        title: 'New Task Assigned',
        bodyHtml: `
          <p>Hi ${assignee.name},</p>
          <p>You have been assigned a new task: <strong>${task.title}</strong>.</p>
          <p>Priority: ${task.priority}</p>
        `,
      });
      sendEmail({
        to: assignee.email,
        subject: `${process.env.AGENCY_NAME || "Patel's Media"} — New Task: ${task.title}`,
        html,
      }).catch(() => {});
    }

    const populated = await task.populate('assignedTo', 'name email teamTitle');
    res.status(201).json({ success: true, message: 'Task created', task: populated });
  } catch (error) {
    next(error);
  }
};

// PUT /api/tasks/:id (Admin or Assigned Team)
export const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (req.user.role !== 'admin' && task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const allowed = req.user.role === 'admin'
      ? ['title', 'description', 'assignedTo', 'clientId', 'priority', 'status', 'deadline', 'notes']
      : ['status', 'notes'];

    for (const key of allowed) {
      if (req.body[key] !== undefined) task[key] = req.body[key];
    }

    await task.save();
    res.status(200).json({ success: true, message: 'Task updated', task });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/tasks/:id (Admin)
export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }
    res.status(200).json({ success: true, message: 'Task deleted' });
  } catch (error) {
    next(error);
  }
};
