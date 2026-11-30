import express from 'express';
import { createVideo, deleteVideo, getVideoById, getVideos, updateVideo } from '../controllers/videoController.js';
import { optionalProtect, protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/', optionalProtect, getVideos);
router.get('/:id', getVideoById);
router.post(
  '/',
  protect,
  authorize('admin', 'team'),
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 },
  ]),
  createVideo
);
router.put('/:id', protect, authorize('admin', 'team'), updateVideo);
router.delete('/:id', protect, authorize('admin'), deleteVideo);

export default router;
