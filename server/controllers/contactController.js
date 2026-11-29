import Contact from '../models/Contact.js';
import { buildEmailTemplate, sendEmail } from '../utils/sendEmail.js';

// POST /api/contacts (Public)
export const createContact = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    const contact = await Contact.create({
      name,
      email,
      phone,
      subject,
      message,
      userId: req.user?._id || null,
    });

    const autoReplyHtml = buildEmailTemplate({
      title: 'We Received Your Message',
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>Thanks for reaching out regarding <strong>${subject}</strong>. Our team will get back to you within 24 hours.</p>
      `,
    });

    sendEmail({
      to: email,
      subject: `${process.env.AGENCY_NAME || "Patel's Media"} — Message Received`,
      html: autoReplyHtml,
    }).catch(() => {});

    res.status(201).json({
      success: true,
      message: 'Message sent! We will get back to you soon.',
      contact,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/contacts (Role-filtered)
export const getContacts = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'user') filter.userId = req.user._id;
    else if (req.user.role === 'team') filter.assignedTo = req.user._id;

    const contacts = await Contact.find(filter)
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, contacts });
  } catch (error) {
    next(error);
  }
};

// PUT /api/contacts/:id/reply (Admin / Assigned Team)
export const replyContact = async (req, res, next) => {
  try {
    const { reply, isRead, assignedTo } = req.body;
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }

    if (isRead !== undefined) contact.isRead = isRead;
    if (assignedTo !== undefined && req.user.role === 'admin') contact.assignedTo = assignedTo || null;

    if (reply) {
      contact.reply = reply;
      contact.isRead = true;
      contact.repliedAt = new Date();

      const html = buildEmailTemplate({
        title: `Re: ${contact.subject}`,
        bodyHtml: `<p>Hi ${contact.name},</p><p>${reply}</p>`,
      });

      sendEmail({
        to: contact.email,
        subject: `Re: ${contact.subject} — ${process.env.AGENCY_NAME || "Patel's Media"}`,
        html,
      }).catch(() => {});
    }

    await contact.save();
    res.status(200).json({ success: true, message: 'Message updated', contact });
  } catch (error) {
    next(error);
  }
};
