import express from 'express';
import { createService, deleteService, getServices, updateService } from '../controllers/serviceController.js';
import { optionalProtect, protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/', optionalProtect, getServices);
router.post('/', protect, authorize('admin'), createService);
router.put('/:id', protect, authorize('admin'), updateService);
router.delete('/:id', protect, authorize('admin'), deleteService);

export default router;
