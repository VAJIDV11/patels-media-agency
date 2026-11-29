import express from 'express';
import { createBlog, deleteBlog, getBlogBySlug, getBlogs, updateBlog } from '../controllers/blogController.js';
import { optionalProtect, protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/', optionalProtect, getBlogs);
router.get('/:slug', getBlogBySlug);
router.post('/', protect, authorize('admin', 'team'), upload.single('coverImage'), createBlog);
router.put('/:id', protect, authorize('admin', 'team'), updateBlog);
router.delete('/:id', protect, authorize('admin'), deleteBlog);

export default router;
