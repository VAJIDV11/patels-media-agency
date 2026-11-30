import Booking from '../models/Booking.js';
import Schedule from '../models/Schedule.js';
import User from '../models/User.js';
import { createNotification, notifyAdmins } from './notify.js';
import { buildEmailTemplate, sendEmail } from './sendEmail.js';

/**
 * Check for Bookings and Shoot Schedules happening within the next 24 hours
 * and send 24h early reminders via both email (to Admin) and in-app notifications.
 */
export const run24HourReminders = async () => {
  try {
    const now = new Date();
    const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const adminEmail = process.env.ADMIN_EMAIL;

    // 1. Booking 24h reminders
    const upcomingBookings = await Booking.find({
      reminder24hSent: false,
      status: { $in: ['Pending', 'Approved'] },
      appointmentDate: { $gte: now, $lte: in24Hours },
    })
      .populate('userId', 'name email')
      .populate('serviceId', 'title');

    for (const b of upcomingBookings) {
      const dateStr = new Date(b.appointmentDate).toDateString();
      const title = '24h Appointment Reminder';
      const msg = `${b.serviceId?.title || 'Appointment'} with ${b.userId?.name || 'Client'} on ${dateStr} at ${b.timeSlot}.`;

      await notifyAdmins({ title, message: msg, type: 'reminder' });
      if (b.assignedTeamMember) {
        await createNotification(b.assignedTeamMember, { title, message: msg, type: 'reminder' });
      }

      if (adminEmail) {
        const html = buildEmailTemplate({
          title,
          bodyHtml: `<p>Reminder: You have an upcoming appointment within 24 hours.</p><p>${msg}</p>`,
        });
        await sendEmail({
          to: adminEmail,
          subject: `${process.env.AGENCY_NAME || "Patel's Media"} — 24h Reminder: ${b.serviceId?.title || 'Appointment'}`,
          html,
        }).catch(() => {});
      }

      b.reminder24hSent = true;
      await b.save({ validateBeforeSave: false });
    }

    // 2. Shoot Schedule 24h reminders
    const upcomingSchedules = await Schedule.find({
      reminder24hSent: false,
      status: 'Scheduled',
      shootDate: { $gte: now, $lte: in24Hours },
    }).populate('assignedMembers', 'name email');

    for (const s of upcomingSchedules) {
      const dateStr = new Date(s.shootDate).toDateString();
      const title = '24h Shoot Schedule Reminder';
      const msg = `Shoot "${s.title}" at ${s.location} on ${dateStr} at ${s.shootTime}.`;

      await notifyAdmins({ title, message: msg, type: 'reminder' });
      if (s.assignedMembers?.length) {
        await createNotification(
          s.assignedMembers.map((m) => m._id),
          { title, message: msg, type: 'reminder' }
        );
      }

      const recipients = new Set();
      if (adminEmail) recipients.add(adminEmail);
      s.assignedMembers?.forEach((m) => {
        if (m.email) recipients.add(m.email);
      });

      for (const email of recipients) {
        const html = buildEmailTemplate({
          title,
          bodyHtml: `<p>Reminder: Upcoming shoot within 24 hours.</p><p><strong>${s.title}</strong><br/>Location: ${s.location}<br/>Date: ${dateStr} at ${s.shootTime}</p>`,
        });
        await sendEmail({
          to: email,
          subject: `${process.env.AGENCY_NAME || "Patel's Media"} — 24h Shoot Reminder: ${s.title}`,
          html,
        }).catch(() => {});
      }

      s.reminder24hSent = true;
      await s.save({ validateBeforeSave: false });
    }
  } catch (error) {
    console.error('24h Reminder check error:', error.message);
  }
};

/**
 * Start background interval (every 15 minutes) for 24-hour reminders.
 */
export const startReminderScheduler = () => {
  run24HourReminders();
  return setInterval(run24HourReminders, 15 * 60 * 1000);
};
