import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Please select a service'],
    },
    assignedTeamMember: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    appointmentDate: {
      type: Date,
      required: [true, 'Appointment date is required'],
    },
    timeSlot: {
      type: String,
      required: [true, 'Time slot is required'],
    },
    meetingType: {
      type: String,
      enum: ['In-Person', 'Video Call', 'Phone Call'],
      default: 'Video Call',
    },
    businessName: {
      type: String,
      trim: true,
      default: '',
    },
    budgetRange: {
      type: String,
      default: 'Flexible',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
    adminNotes: {
      type: String,
      trim: true,
      default: '',
    },
    reminder24hSent: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

bookingSchema.index({ userId: 1, appointmentDate: -1 });
bookingSchema.index({ status: 1, appointmentDate: 1 });

export default mongoose.model('Booking', bookingSchema);
