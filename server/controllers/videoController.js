import Video from '../models/Video.js';
import cloudinary from '../config/cloudinary.js';
import { uploadBufferToCloudinary } from '../middleware/upload.js';

// GET /api/videos
export const getVideos = async (req, res, next) => {
  try {
    const { category, featured, page = 1, limit = 12, includeUnapproved } = req.query;
    const filter = {};

    if (!includeUnapproved || !['admin', 'team'].includes(req.user?.role)) {
      filter.isApproved = true;
    }
    if (category && category !== 'All') filter.category = category;
    if (featured === 'true') filter.isFeatured = true;

    const skip = (Number(page) - 1) * Number(limit);
    const [videos, total] = await Promise.all([
      Video.find(filter)
        .populate('uploadedBy', 'name role')
        .sort({ isFeatured: -1, createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Video.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      videos,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/videos/:id
export const getVideoById = async (req, res, next) => {
  try {
    const video = await Video.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    ).populate('uploadedBy', 'name role');

    if (!video) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }
    res.status(200).json({ success: true, video });
  } catch (error) {
    next(error);
  }
};

// POST /api/videos (Admin / Team)
export const createVideo = async (req, res, next) => {
  try {
    const { title, description, category, brandName, platform, videoUrl, embedUrl, thumbnailUrl, isFeatured } =
      req.body;

    let finalVideoUrl = videoUrl || '';
    let finalThumbUrl = thumbnailUrl || '';
    let publicId = '';

    const videoFile = req.files?.video?.[0] || req.file;
    const thumbFile = req.files?.thumbnail?.[0];

    if (videoFile) {
      const result = await uploadBufferToCloudinary(videoFile.buffer, {
        folder: 'patels-media/videos',
        resourceType: 'video',
      });
      finalVideoUrl = result.secure_url;
      publicId = result.public_id;
      if (!finalThumbUrl && !thumbFile) {
        finalThumbUrl = result.secure_url.replace(/\.[^/.]+$/, '.jpg');
      }
    }

    if (thumbFile) {
      const thumbResult = await uploadBufferToCloudinary(thumbFile.buffer, {
        folder: 'patels-media/thumbnails',
        resourceType: 'image',
      });
      finalThumbUrl = thumbResult.secure_url;
    }

    if (!finalVideoUrl && !embedUrl) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a video file or provide a video/embed URL',
      });
    }

    const video = await Video.create({
      title,
      description,
      category,
      brandName,
      platform,
      videoUrl: finalVideoUrl || embedUrl,
      embedUrl: embedUrl || '',
      thumbnailUrl: finalThumbUrl,
      cloudinaryPublicId: publicId,
      isFeatured: req.user.role === 'admin' ? isFeatured === true || isFeatured === 'true' : false,
      isApproved: req.user.role === 'admin',
      uploadedBy: req.user._id,
    });

    res.status(201).json({ success: true, message: 'Video added successfully', video });
  } catch (error) {
    next(error);
  }
};

// PUT /api/videos/:id (Admin / Owner Team Member)
export const updateVideo = async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    if (req.user.role !== 'admin' && video.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this video' });
    }

    const allowed = ['title', 'description', 'category', 'brandName', 'platform', 'thumbnailUrl', 'embedUrl'];
    if (req.user.role === 'admin') allowed.push('isFeatured', 'isApproved');

    for (const key of allowed) {
      if (req.body[key] !== undefined) video[key] = req.body[key];
    }

    await video.save();
    res.status(200).json({ success: true, message: 'Video updated', video });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/videos/:id (Admin)
export const deleteVideo = async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    if (video.cloudinaryPublicId) {
      await cloudinary.uploader.destroy(video.cloudinaryPublicId, { resource_type: 'video' }).catch(() => {});
    }

    await video.deleteOne();
    res.status(200).json({ success: true, message: 'Video deleted' });
  } catch (error) {
    next(error);
  }
};
