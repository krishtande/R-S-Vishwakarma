import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Please add a service title'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    shortDescription: {
      type: String,
      required: [true, 'Please add a short description'],
      trim: true,
      maxlength: [600, 'Description cannot exceed 600 characters'],
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    iconName: {
      type: String,
      trim: true,
      default: 'Sofa',
    },
    quoteInterest: {
      type: String,
      trim: true,
      default: 'Interior Design',
    },
    items: [
      {
        type: String,
        trim: true,
      },
    ],
    featured: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Service', serviceSchema);
