import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Service title is required'],
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      required: [true, 'Service description is required'],
      trim: true,
    },
    icon: {
      type: String,
      default: 'Video',
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    priceLabel: {
      type: String,
      default: 'Starting at',
    },
    duration: {
      type: String,
      default: '1-3 Days',
    },
    features: {
      type: [String],
      default: [],
    },
    tier: {
      type: String,
      enum: ['Basic', 'Standard', 'Premium', 'Custom'],
      default: 'Standard',
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

serviceSchema.index({ isActive: 1, order: 1 });

export default mongoose.model('Service', serviceSchema);
