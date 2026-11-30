import Schedule from '../models/Schedule.js';
import User from '../models/User.js';
import { createNotification } from '../utils/notify.js';
import { buildEmailTemplate, sendEmail } from '../utils/sendEmail.js';

// GET /api/schedules (Admin sees all; Team sees assigned)
export const getSchedules = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { assignedMembers: req.user._id };
    const schedules = await Schedule.find(filter)
      .populate('assignedMembers', 'name email teamTitle')
      .populate('createdBy', 'name')
      .sort({ shootDate: 1, createdAt: -1 });

    res.status(200).json({ success: true, schedules });
  } catch (error) {
    next(error);
  }
};

// POST /api/schedules (Admin)
export const createSchedule = async (req, res, next) => {
  try {
    const { title, clientName, location, shootDate, shootTime, description, assignedMembers = [] } = req.body;

    const schedule = await Schedule.create({
      title,
      clientName,
      location,
      shootDate: new Date(shootDate),
      shootTime,
      description,
      assignedMembers,
      createdBy: req.user._id,
    });

    if (assignedMembers.length > 0) {
      const dateStr = new Date(shootDate).toDateString();
      await createNotification(assignedMembers, {
        title: 'New Shoot Scheduled',
        message: `You are assigned to "${title}" at ${location} on ${dateStr} (${shootTime}).`,
        type: 'schedule',
      });

      const members = await User.find({ _id: { $in: assignedMembers } }).select('name email');
      for (const m of members) {
        const html = buildEmailTemplate({
          title: 'New Shoot Assignment',
          bodyHtml: `
            <p>Hi ${m.name},</p>
            <p>You have been assigned to a shoot:</p>
            <p><strong>${title}</strong><br/>
            <strong>Location:</strong> ${location}<br/>
            <strong>Date:</strong> ${dateStr} at ${shootTime}</p>
            ${description ? `<p><strong>Details:</strong> ${description}</p>` : ''}
          `,
        });
        sendEmail({
          to: m.email,
          subject: `${process.env.AGENCY_NAME || "Patel's Media"} — Shoot Assigned: ${title}`,
          html,
        }).catch(() => {});
      }
    }

    const populated = await schedule.populate('assignedMembers', 'name email teamTitle');
    res.status(201).json({ success: true, message: 'Shoot scheduled successfully', schedule: populated });
  } catch (error) {
    next(error);
  }
};

// PUT /api/schedules/:id (Admin or Assigned Team status update)
export const updateSchedule = async (req, res, next) => {
  try {
    const schedule = await Schedule.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }

    if (req.user.role !== 'admin') {
      const isAssigned = schedule.assignedMembers.some((id) => id.toString() === req.user._id.toString());
      if (!isAssigned) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
      if (req.body.status) schedule.status = req.body.status;
    } else {
      const fields = ['title', 'clientName', 'location', 'shootDate', 'shootTime', 'description', 'assignedMembers', 'status'];
      for (const f of fields) {
        if (req.body[f] !== undefined) schedule[f] = req.body[f];
      }
    }

    await schedule.save();
    const populated = await schedule.populate('assignedMembers', 'name email teamTitle');
    res.status(200).json({ success: true, message: 'Schedule updated', schedule: populated });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/schedules/:id (Admin)
export const deleteSchedule = async (req, res, next) => {
  try {
    const schedule = await Schedule.findByIdAndDelete(req.params.id);
    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }
    res.status(200).json({ success: true, message: 'Schedule deleted' });
  } catch (error) {
    next(error);
  }
};
