import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    vacancyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vacancy', required: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    coverNote: { type: String, default: '' },
    cvUrl: { type: String, required: true },
    cvOriginalName: { type: String, required: true },
    status: {
      type: String,
      enum: ['new', 'reviewed', 'shortlisted', 'rejected'],
      default: 'new',
    },
    hrNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Application = mongoose.model('Application', applicationSchema);
