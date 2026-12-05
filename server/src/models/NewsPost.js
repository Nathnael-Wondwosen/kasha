import mongoose from 'mongoose';

const newsPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    category: { type: String, default: 'Harvest Update' },
    excerpt: { type: String, required: true },
    body: { type: String, required: true },
    imageUrl: { type: String, default: '' },
    publishedAt: { type: Date, default: Date.now },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const NewsPost = mongoose.model('NewsPost', newsPostSchema);
