import mongoose from 'mongoose';

const contactMessageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [100, 'Full name cannot exceed 100 characters'],
      required: [true, 'Please add a name'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [254, 'Email address is too long'],
      required: [
        function () {
          return this.type !== 'Quote';
        },
        'Please add an email',
      ],
    },
    phone: {
      type: String,
      trim: true,
      required: [true, 'Please add a phone number'],
    },
    service: {
      type: String,
      trim: true,
      maxlength: [100, 'Service name cannot exceed 100 characters'],
    },
    message: {
      type: String,
      trim: true,
      minlength: [10, 'Message must be at least 10 characters long'],
      maxlength: [2000, 'Message cannot exceed 2000 characters'],
      required: [true, 'Please add a message'],
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    type: {
      type: String,
      enum: ['Message', 'Quote'],
      default: 'Message',
    },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Completed'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

export default mongoose.model('ContactMessage', contactMessageSchema);
