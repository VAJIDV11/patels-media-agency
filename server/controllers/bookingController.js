import Booking from '../models/Booking.js';
import Service from '../models/Service.js';
import SiteSettings from '../models/SiteSettings.js';
import { createNotification, notifyAdmins } from '../utils/notify.js';
import { buildEmailTemplate, sendEmail } from '../utils/sendEmail.js';

// GET /api/bookings/available-slots?date=YYYY-MM-DD
export const getAvailableSlots = async (req, res, next) => {
  try {
    const { date } = req.query;
    const settings = await SiteSettings.findOne();
    const allSlots = settings?.bookingSlots || ['10:00 AM', '11:30 AM', '02:00 PM', '03:30 PM', '05:00 PM'];

    if (!date) {
      return res.status(200).json({ success: true, slots: allSlots, bookedSlots: [] });
    }

    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const existing = await Booking.find({
      appointmentDate: { $gte: start, $lte: end },
      status: { $in: ['Pending', 'Approved'] },
    }).select('timeSlot');

    const bookedSlots = existing.map((b) => b.timeSlot);
    res.status(200).json({ success: true, slots: allSlots, bookedSlots });
  } catch (error) {
    next(error);
  }
};

// POST /api/bookings (Authenticated User)
export const createBooking = async (req, res, next) => {
  try {
    const { serviceId, appointmentDate, timeSlot, meetingType, businessName, budgetRange, notes } = req.body;

    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Selected service not found' });
    }

    const bookingDate = new Date(appointmentDate);
    if (bookingDate < new Date().setHours(0, 0, 0, 0)) {
      return res.status(400).json({ success: false, message: 'Cannot book an appointment in the past' });
    }

    const dayStart = new Date(bookingDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(bookingDate);
    dayEnd.setHours(23, 59, 59, 999);

    const conflict = await Booking.findOne({
      appointmentDate: { $gte: dayStart, $lte: dayEnd },
      timeSlot,
      status: { $in: ['Pending', 'Approved'] },
    });

    if (conflict) {
      return res.status(409).json({
        success: false,
        message: 'This time slot is already booked. Please choose another slot.',
      });
    }

    const booking = await Booking.create({
      userId: req.user._id,
      serviceId,
      appointmentDate: bookingDate,
      timeSlot,
      meetingType,
      businessName: businessName || req.user.businessName || '',
      budgetRange,
      notes,
    });

    const populated = await booking.populate('serviceId', 'title price');

    await notifyAdmins({
      title: 'New Booking Appointment',
      message: `${req.user.name} booked ${service.title} on ${bookingDate.toDateString()} (${timeSlot}).`,
      type: 'booking',
    });

    // Notify user & admin asynchronously
    const userHtml = buildEmailTemplate({
      title: 'Appointment Request Received',
      bodyHtml: `
        <p>Hi ${req.user.name},</p>
        <p>We received your booking request for <strong>${service.title}</strong>.</p>
        <p><strong>Date:</strong> ${bookingDate.toDateString()}<br/>
        <strong>Time:</strong> ${timeSlot}<br/>
        <strong>Type:</strong> ${meetingType}</p>
        <p>Our team will review and confirm shortly.</p>
      `,
    });

    sendEmail({
      to: req.user.email,
      subject: `${process.env.AGENCY_NAME || "Patel's Media"} — Booking Confirmation`,
      html: userHtml,
    }).catch(() => {});

    if (process.env.ADMIN_EMAIL) {
      const adminHtml = buildEmailTemplate({
        title: 'New Client Booking Request',
        bodyHtml: `
          <p><strong>Client:</strong> ${req.user.name} (${req.user.email})</p>
          <p><strong>Service:</strong> ${service.title}</p>
          <p><strong>Date &amp; Time:</strong> ${bookingDate.toDateString()} at ${timeSlot}</p>
          <p><strong>Notes:</strong> ${notes || 'None'}</p>
        `,
      });
      sendEmail({
        to: process.env.ADMIN_EMAIL,
        subject: `New Booking: ${service.title} — ${req.user.name}`,
        html: adminHtml,
      }).catch(() => {});
    }

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully!',
      booking: populated,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/bookings (Role-filtered)
export const getBookings = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'user') {
      filter.userId = req.user._id;
    } else if (req.user.role === 'team') {
      filter.assignedTeamMember = req.user._id;
    }
    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }

    const bookings = await Booking.find(filter)
      .populate('userId', 'name email phone businessName')
      .populate('serviceId', 'title price duration')
      .populate('assignedTeamMember', 'name email teamTitle')
      .sort({ appointmentDate: -1, createdAt: -1 });

    res.status(200).json({ success: true, bookings });
  } catch (error) {
    next(error);
  }
};

// PUT /api/bookings/:id/status (Admin / Assigned Team / User cancel)
export const updateBookingStatus = async (req, res, next) => {
  try {
    const { status, adminNotes, assignedTeamMember } = req.body;
    const booking = await Booking.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('serviceId', 'title');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (req.user.role === 'user') {
      if (booking.userId._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
      if (status !== 'Cancelled') {
        return res.status(403).json({ success: false, message: 'Users can only cancel their own bookings' });
      }
    }

    if (status) booking.status = status;
    if (adminNotes !== undefined && req.user.role !== 'user') booking.adminNotes = adminNotes;
    if (assignedTeamMember !== undefined && req.user.role === 'admin') {
      booking.assignedTeamMember = assignedTeamMember || null;
    }

    await booking.save();

    if (assignedTeamMember && req.user.role === 'admin') {
      await createNotification(assignedTeamMember, {
        title: 'Booking Assigned to You',
        message: `You were assigned to ${booking.serviceId?.title || 'Appointment'} for ${booking.userId?.name} on ${new Date(booking.appointmentDate).toDateString()} (${booking.timeSlot}).`,
        type: 'booking',
      });
    }

    if (status && ['Approved', 'Rejected'].includes(status)) {
      const html = buildEmailTemplate({
        title: `Booking ${status}`,
        bodyHtml: `
          <p>Hi ${booking.userId.name},</p>
          <p>Your appointment for <strong>${booking.serviceId?.title || 'Service'}</strong> on <strong>${new Date(booking.appointmentDate).toDateString()} (${booking.timeSlot})</strong> has been <strong>${status}</strong>.</p>
          ${adminNotes ? `<p><strong>Note from team:</strong> ${adminNotes}</p>` : ''}
        `,
      });
      sendEmail({
        to: booking.userId.email,
        subject: `${process.env.AGENCY_NAME || "Patel's Media"} — Booking ${status}`,
        html,
      }).catch(() => {});
    }

    res.status(200).json({ success: true, message: 'Booking updated', booking });
  } catch (error) {
    next(error);
  }
};
