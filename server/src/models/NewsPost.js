import mongoose from 'mongoose';

export const NEWS_LIMITS = Object.freeze({
  title: 160,
  slug: 120,
  category: 40,
  excerpt: 320,
  body: 30000,
  author: 80,
  imageAlt: 160,
  tag: 30,
  tags: 10,
});

const newsPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: NEWS_LIMITS.title },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: NEWS_LIMITS.slug },
    category: { type: String, default: 'Company News', trim: true, maxlength: NEWS_LIMITS.category },
    excerpt: { type: String, required: true, trim: true, maxlength: NEWS_LIMITS.excerpt },
    // Plain text with light formatting: blank line = new paragraph, "## " = subheading,
    // "- " = bullet, "> " = quote. Rendered as React elements, never as raw HTML.
    body: { type: String, required: true, maxlength: NEWS_LIMITS.body },
    imageUrl: { type: String, default: '' },
    imageAlt: { type: String, default: '', trim: true, maxlength: NEWS_LIMITS.imageAlt },
    author: { type: String, default: 'Kasha Export Desk', trim: true, maxlength: NEWS_LIMITS.author },
    tags: { type: [String], default: [] },
    // Pinned as the lead story on the newsroom page.
    featured: { type: Boolean, default: false },
    // published=false is a draft. A published post with a future publishedAt is scheduled
    // and stays hidden from the public site until that time.
    published: { type: Boolean, default: true },
    publishedAt: { type: Date, default: Date.now },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

newsPostSchema.index({ published: 1, publishedAt: -1 });
newsPostSchema.index({ category: 1 });

export const NewsPost = mongoose.model('NewsPost', newsPostSchema);
