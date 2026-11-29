import Blog from '../models/Blog.js';
import { uploadBufferToCloudinary } from '../middleware/upload.js';

// GET /api/blogs
export const getBlogs = async (req, res, next) => {
  try {
    const { category, status, page = 1, limit = 9 } = req.query;
    const filter = {};

    if (['admin', 'team'].includes(req.user?.role) && status) {
      filter.status = status;
    } else if (!['admin', 'team'].includes(req.user?.role)) {
      filter.status = 'Published';
    }

    if (category && category !== 'All') filter.category = category;

    const skip = (Number(page) - 1) * Number(limit);
    const [blogs, total] = await Promise.all([
      Blog.find(filter)
        .populate('author', 'name avatar teamTitle')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Blog.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      blogs,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/blogs/:slug
export const getBlogBySlug = async (req, res, next) => {
  try {
    const blog = await Blog.findOneAndUpdate(
      { slug: req.params.slug },
      { $inc: { views: 1 } },
      { new: true }
    ).populate('author', 'name avatar teamTitle');

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }
    res.status(200).json({ success: true, blog });
  } catch (error) {
    next(error);
  }
};

// POST /api/blogs (Admin / Team)
export const createBlog = async (req, res, next) => {
  try {
    let coverImage = req.body.coverImage || '';
    if (req.file) {
      const result = await uploadBufferToCloudinary(req.file.buffer, {
        folder: 'patels-media/blogs',
        resourceType: 'image',
      });
      coverImage = result.secure_url;
    }

    const status = req.user.role === 'admin' ? req.body.status || 'Published' : 'Draft';

    const blog = await Blog.create({
      ...req.body,
      coverImage,
      status,
      author: req.user._id,
    });

    res.status(201).json({ success: true, message: 'Blog post created', blog });
  } catch (error) {
    next(error);
  }
};

// PUT /api/blogs/:id (Admin / Author)
export const updateBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }

    if (req.user.role !== 'admin' && blog.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const allowed = ['title', 'excerpt', 'content', 'category', 'tags', 'coverImage'];
    if (req.user.role === 'admin') allowed.push('status');

    for (const key of allowed) {
      if (req.body[key] !== undefined) blog[key] = req.body[key];
    }

    await blog.save();
    res.status(200).json({ success: true, message: 'Blog post updated', blog });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/blogs/:id (Admin)
export const deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }
    res.status(200).json({ success: true, message: 'Blog post deleted' });
  } catch (error) {
    next(error);
  }
};
