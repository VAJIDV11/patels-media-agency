import mongoose from 'mongoose';

const scheduleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Shoot title is required'],
      trim: true,
      maxlength: 140,
    },
    clientName: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      required: [true, 'Shoot location is required'],
      trim: true,
    },
    shootDate: {
      type: Date,
      required: [true, 'Shoot date is required'],
    },
    shootTime: {
      type: String,
      required: [true, 'Shoot time is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    assignedMembers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['Scheduled', 'In Progress', 'Completed', 'Cancelled'],
      default: 'Scheduled',
    },
    reminder24hSent: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

scheduleSchema.index({ shootDate: 1, status: 1 });
scheduleSchema.index({ assignedMembers: 1, shootDate: 1 });

export default mongoose.model('Schedule', scheduleSchema);
