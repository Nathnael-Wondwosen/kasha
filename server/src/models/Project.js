import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    tag: { type: String, default: 'Supply Programme' },
    location: { type: String, default: 'Ethiopia (Placeholder)' },
    summary: { type: String, required: true },
    impactMetric: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Project = mongoose.model('Project', projectSchema);
