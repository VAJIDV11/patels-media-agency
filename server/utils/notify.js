import Notification from '../models/Notification.js';
import User from '../models/User.js';

/**
 * Create an in-app notification for one or more user IDs.
 */
export const createNotification = async (recipientIds, { title, message, type = 'booking' }) => {
  const ids = Array.isArray(recipientIds) ? recipientIds.filter(Boolean) : [recipientIds].filter(Boolean);
  if (ids.length === 0) return;

  const docs = ids.map((recipient) => ({ recipient, title, message, type }));
  await Notification.insertMany(docs).catch(() => {});
};

/**
 * Notify all active Admin users in-app.
 */
export const notifyAdmins = async ({ title, message, type = 'booking' }) => {
  const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
  const adminIds = admins.map((a) => a._id);
  await createNotification(adminIds, { title, message, type });
};
