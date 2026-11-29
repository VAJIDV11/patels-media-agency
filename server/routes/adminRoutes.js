import express from 'express';
import {
  createTeamMember,
  getDashboardStats,
  getPublicTeam,
  getSiteSettings,
  getUsers,
  updateSiteSettings,
  updateUserByAdmin,
} from '../controllers/adminController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/team/public', getPublicTeam);
router.get('/settings', getSiteSettings);
router.put('/settings', protect, authorize('admin'), updateSiteSettings);

router.get('/stats', protect, getDashboardStats);
router.get('/users', protect, authorize('admin', 'team'), getUsers);
router.post('/team', protect, authorize('admin'), createTeamMember);
router.put('/users/:id', protect, authorize('admin'), updateUserByAdmin);

export default router;
