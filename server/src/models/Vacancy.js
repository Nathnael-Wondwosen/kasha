import mongoose from 'mongoose';

const vacancySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    employmentType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Seasonal'],
      default: 'Full-time',
    },
    description: { type: String, required: true },
    requirements: { type: [String], default: [] },
    closingDate: { type: Date },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
  },
  { timestamps: true }
);

export const Vacancy = mongoose.model('Vacancy', vacancySchema);
