import mongoose from 'mongoose';

const videoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Video title is required'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    videoUrl: {
      type: String,
      required: [true, 'Video URL is required'],
    },
    embedUrl: {
      type: String,
      default: '',
    },
    thumbnailUrl: {
      type: String,
      default: '',
    },
    cloudinaryPublicId: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Store Promotion', 'Instagram Reels', 'Food & Cafe', 'Fashion & Lifestyle', 'Brand Sponsorship', 'Events', 'Other'],
      default: 'Store Promotion',
    },
    brandName: {
      type: String,
      trim: true,
      default: '',
    },
    platform: {
      type: String,
      enum: ['Instagram', 'YouTube', 'Both', 'Other'],
      default: 'Instagram',
    },
    views: {
      type: Number,
      default: 0,
    },
    likes: {
      type: Number,
      default: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isApproved: {
      type: Boolean,
      default: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

videoSchema.index({ category: 1, isFeatured: -1, createdAt: -1 });

export default mongoose.model('Video', videoSchema);
