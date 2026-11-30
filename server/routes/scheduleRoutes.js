import express from 'express';
import { createSchedule, deleteSchedule, getSchedules, updateSchedule } from '../controllers/scheduleController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

router.use(protect, authorize('admin', 'team'));
router.get('/', getSchedules);
router.post('/', authorize('admin'), createSchedule);
router.put('/:id', updateSchedule);
router.delete('/:id', authorize('admin'), deleteSchedule);

export default router;
