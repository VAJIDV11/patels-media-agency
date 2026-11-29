import express from 'express';
import { createTask, deleteTask, getTasks, updateTask } from '../controllers/taskController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

router.use(protect, authorize('admin', 'team'));
router.get('/', getTasks);
router.post('/', authorize('admin'), createTask);
router.put('/:id', updateTask);
router.delete('/:id', authorize('admin'), deleteTask);

export default router;
