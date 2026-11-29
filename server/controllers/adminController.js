import User from '../models/User.js';
import Video from '../models/Video.js';
import Booking from '../models/Booking.js';
import Blog from '../models/Blog.js';
import Review from '../models/Review.js';
import Contact from '../models/Contact.js';
import Task from '../models/Task.js';
import SiteSettings from '../models/SiteSettings.js';

// GET /api/admin/stats (Role-specific dashboard overview)
export const getDashboardStats = async (req, res, next) => {
  try {
    if (req.user.role === 'admin') {
      const [usersCount, teamCount, videosCount, bookingsCount, pendingBookings, pendingReviews, unreadContacts] =
        await Promise.all([
          User.countDocuments({ role: 'user' }),
          User.countDocuments({ role: 'team' }),
          Video.countDocuments(),
          Booking.countDocuments(),
          Booking.countDocuments({ status: 'Pending' }),
          Review.countDocuments({ isApproved: false }),
          Contact.countDocuments({ isRead: false }),
        ]);

      return res.status(200).json({
        success: true,
        stats: {
          usersCount,
          teamCount,
          videosCount,
          bookingsCount,
          pendingBookings,
          pendingReviews,
          unreadContacts,
        },
      });
    }

    if (req.user.role === 'team') {
      const [myTasks, pendingTasks, assignedBookings, myVideos] = await Promise.all([
        Task.countDocuments({ assignedTo: req.user._id }),
        Task.countDocuments({ assignedTo: req.user._id, status: { $ne: 'Completed' } }),
        Booking.countDocuments({ assignedTeamMember: req.user._id }),
        Video.countDocuments({ uploadedBy: req.user._id }),
      ]);

      return res.status(200).json({
        success: true,
        stats: { myTasks, pendingTasks, assignedBookings, myVideos },
      });
    }

    const [myBookings, pendingBookings, myMessages] = await Promise.all([
      Booking.countDocuments({ userId: req.user._id }),
      Booking.countDocuments({ userId: req.user._id, status: 'Pending' }),
      Contact.countDocuments({ userId: req.user._id }),
    ]);

    res.status(200).json({
      success: true,
      stats: { myBookings, pendingBookings, myMessages },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/users (Admin & Team)
export const getUsers = async (req, res, next) => {
  try {
    const filter = req.query.role ? { role: req.query.role } : {};
    const users = await User.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/team/public (Public team directory for About page)
export const getPublicTeam = async (_req, res, next) => {
  try {
    const team = await User.find({ role: { $in: ['admin', 'team'] }, isActive: true })
      .select('name avatar role teamTitle bio')
      .sort({ role: 1, createdAt: 1 });
    res.status(200).json({ success: true, team });
  } catch (error) {
    next(error);
  }
};

// POST /api/admin/team (Admin invites/creates a team member)
export const createTeamMember = async (req, res, next) => {
  try {
    const { name, email, password, phone, teamTitle, bio } = req.body;
    const existing = await User.findOne({ email });

    if (existing) {
      existing.role = 'team';
      existing.teamTitle = teamTitle || existing.teamTitle || 'Content Creator';
      existing.isEmailVerified = true;
      existing.isActive = true;
      await existing.save({ validateBeforeSave: false });
      return res.status(200).json({ success: true, message: 'Existing user promoted to team member', user: existing });
    }

    const member = await User.create({
      name,
      email,
      password,
      phone: phone || '',
      teamTitle: teamTitle || 'Content Creator',
      bio: bio || '',
      role: 'team',
      isEmailVerified: true,
      isActive: true,
    });

    res.status(201).json({ success: true, message: 'Team member created', user: member });
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/users/:id (Admin updates user role/status)
export const updateUserByAdmin = async (req, res, next) => {
  try {
    const { role, isActive, teamTitle } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (role && ['admin', 'team', 'user'].includes(role)) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;
    if (teamTitle !== undefined) user.teamTitle = teamTitle;

    await user.save({ validateBeforeSave: false });
    res.status(200).json({ success: true, message: 'User updated', user });
  } catch (error) {
    next(error);
  }
};

// GET /api/settings (Public)
export const getSiteSettings = async (_req, res, next) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) {
      settings = await SiteSettings.create({});
    }
    res.status(200).json({ success: true, settings });
  } catch (error) {
    next(error);
  }
};

// PUT /api/settings (Admin)
export const updateSiteSettings = async (req, res, next) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) {
      settings = await SiteSettings.create(req.body);
    } else {
      Object.assign(settings, req.body);
      await settings.save();
    }
    res.status(200).json({ success: true, message: 'Site settings updated', settings });
  } catch (error) {
    next(error);
  }
};
