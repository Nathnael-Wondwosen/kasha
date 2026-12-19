import express from 'express';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { Product } from '../models/Product.js';
import { Service } from '../models/Service.js';
import { Project } from '../models/Project.js';
import { NewsPost } from '../models/NewsPost.js';
import { GalleryItem } from '../models/GalleryItem.js';
import { Vacancy } from '../models/Vacancy.js';
import { Application } from '../models/Application.js';
import { QuoteRequest } from '../models/QuoteRequest.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { uploadCv } from '../middleware/upload.js';
import { notifyNewOrder } from '../utils/mailer.js';
import { checkSpam } from '../utils/spamGuard.js';
import { livePostFilter, toPublicPost } from '../utils/news.js';
import { isAcceptingApplications, liveVacancyFilter } from '../utils/vacancies.js';
import { MongoRateLimitStore } from '../utils/mongoRateLimitStore.js';
import { BUCKETS, deleteFile, findFile, sendStoredFile, storeFile } from '../utils/fileStorage.js';

const router = express.Router();

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 25,
  standardHeaders: true,
  legacyHeaders: false,
  // Shared across serverless instances; an in-memory count would reset per instance.
  store: new MongoRateLimitStore({ prefix: 'public-forms' }),
  message: { error: 'Too many submissions. Please wait a few minutes and try again.' },
});

// Public CMS images (uploaded through POST /api/admin/upload).
router.get('/media/:id', async (req, res, next) => {
  try {
    const file = await findFile(BUCKETS.media, req.params.id);
    if (!file) return res.status(404).json({ error: 'File not found' });
    await sendStoredFile(res, BUCKETS.media, file, {
      contentType: file.metadata?.contentType,
      disposition: 'inline',
      // File ids never change content, so browsers and the CDN may cache forever.
      cacheControl: 'public, max-age=31536000, immutable',
    });
  } catch (err) {
    if (res.headersSent) return res.destroy(err);
    next(err);
  }
});

router.get('/bootstrap', async (_req, res, next) => {
  try {
    const [settings, featuredProducts, services, projects, openVacanciesCount] = await Promise.all([
      SiteSettings.findOne({ singletonKey: 'primary' }).lean(),
      Product.find({ active: true, featured: true }).sort({ createdAt: 1 }).limit(6).lean(),
      Service.find({ active: true }).sort({ order: 1 }).lean(),
      Project.find({ active: true, featured: true }).limit(3).lean(),
      Vacancy.countDocuments(liveVacancyFilter()),
    ]);

    res.json({
      settings,
      featuredProducts,
      services,
      projects,
      openVacanciesCount,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/products', async (req, res, next) => {
  try {
    const { category, month, q } = req.query;
    const filter = { active: true };
    if (category && category !== 'all') filter.category = category;
    if (month) filter.seasonMonths = Number(month);
    if (q) filter.name = { $regex: String(q), $options: 'i' };

    const products = await Product.find(filter).sort({ featured: -1, name: 1 }).lean();
    res.json({ products });
  } catch (err) {
    next(err);
  }
});

router.get('/products/:slug', async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, active: true }).lean();
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

router.get('/services', async (_req, res, next) => {
  try {
    const services = await Service.find({ active: true }).sort({ order: 1 }).lean();
    res.json({ services });
  } catch (err) {
    next(err);
  }
});

router.get('/projects', async (_req, res, next) => {
  try {
    const projects = await Project.find({ active: true }).sort({ featured: -1, createdAt: -1 }).lean();
    res.json({ projects });
  } catch (err) {
    next(err);
  }
});

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Newsroom listing.
 * Query: category, q (search), page (1+), limit (1-24), withFeatured=1 (also return the lead story,
 * excluded from `posts` so pagination never repeats it).
 */
router.get('/news', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(24, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const category = typeof req.query.category === 'string' ? req.query.category.slice(0, 40) : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
    const live = livePostFilter();

    let featured = null;
    if (req.query.withFeatured === '1') {
      featured =
        (await NewsPost.findOne({ ...live, featured: true }).sort({ publishedAt: -1 }).lean()) ||
        (await NewsPost.findOne(live).sort({ publishedAt: -1 }).lean());
    }

    const filter = { ...live };
    if (category && category !== 'All') filter.category = category;
    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ title: rx }, { excerpt: rx }, { tags: rx }];
    }
    if (featured) filter._id = { $ne: featured._id };

    const [posts, total, categories] = await Promise.all([
      NewsPost.find(filter)
        .sort({ publishedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      NewsPost.countDocuments(filter),
      NewsPost.distinct('category', live),
    ]);

    res.json({
      featured: featured ? toPublicPost(featured) : null,
      posts: posts.map((p) => toPublicPost(p)),
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
      categories: categories.filter(Boolean).sort(),
    });
  } catch (err) {
    next(err);
  }
});

/** Single article (counts a view) plus up to three related stories. */
router.get('/news/:slug', async (req, res, next) => {
  try {
    const slug = String(req.params.slug || '').toLowerCase().slice(0, 120);
    const live = livePostFilter();
    const post = await NewsPost.findOneAndUpdate(
      { ...live, slug },
      { $inc: { views: 1 } },
      { returnDocument: 'after', timestamps: false }
    ).lean();
    if (!post) return res.status(404).json({ error: 'Article not found' });

    let related = await NewsPost.find({ ...live, category: post.category, _id: { $ne: post._id } })
      .sort({ publishedAt: -1 })
      .limit(3)
      .lean();
    if (related.length < 3) {
      const more = await NewsPost.find({ ...live, _id: { $nin: [post._id, ...related.map((r) => r._id)] } })
        .sort({ publishedAt: -1 })
        .limit(3 - related.length)
        .lean();
      related = [...related, ...more];
    }

    res.json({ post: toPublicPost(post, { withBody: true }), related: related.map((r) => toPublicPost(r)) });
  } catch (err) {
    next(err);
  }
});

router.get('/gallery', async (req, res, next) => {
  try {
    const { category } = req.query;
    const filter = { active: true };
    if (category && category !== 'all') filter.category = category;
    const items = await GalleryItem.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.get('/vacancies', async (_req, res, next) => {
  try {
    const vacancies = await Vacancy.find(liveVacancyFilter()).sort({ createdAt: -1 }).lean();
    res.json({ vacancies });
  } catch (err) {
    next(err);
  }
});

router.post('/quotes', formLimiter, async (req, res, next) => {
  try {
    const spam = checkSpam(req.body);
    if (spam.isSpam) {
      return res.status(202).json({ ok: true, message: 'Quote request received' });
    }

    const { buyerName, company, organizationType, email, phone, category, productName, destination, notes } = req.body || {};

    const required = [buyerName, company, email, phone, productName];
    if (required.some((v) => typeof v !== 'string' || !v.trim())) {
      return res.status(400).json({ error: 'Please complete all required fields.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const order = await QuoteRequest.create({
      buyerName,
      company,
      organizationType: organizationType || undefined,
      email,
      phone,
      category: category || undefined,
      productName,
      destination,
      notes,
    });

    // The request is already saved, so a mail problem must not fail the submission.
    await notifyNewOrder(order);

    res.status(201).json({
      ok: true,
      referenceCode: order.referenceCode,
      message: 'Thank you. Our team will review your order request and respond within 1 business day.',
    });
  } catch (err) {
    next(err);
  }
});

router.post('/contact', formLimiter, async (req, res, next) => {
  try {
    const spam = checkSpam(req.body);
    if (spam.isSpam) {
      return res.status(202).json({ ok: true, message: 'Message received' });
    }

    const { name, email, phone, company, subject, message } = req.body || {};
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'Name, email, subject, and message are required.' });
    }

    await ContactMessage.create({ name, email, phone, company, subject, message });
    res.status(201).json({ ok: true, message: 'Thank you for reaching out. We will reply shortly.' });
  } catch (err) {
    next(err);
  }
});

router.post('/careers/:vacancyId/apply', formLimiter, uploadCv, async (req, res, next) => {
  let cvFileId = null;
  try {
    const spam = checkSpam(req.body);
    if (spam.isSpam) {
      return res.status(202).json({ ok: true, message: 'Application received' });
    }

    const vacancy = mongoose.isValidObjectId(req.params.vacancyId)
      ? await Vacancy.findById(req.params.vacancyId)
      : null;
    if (!isAcceptingApplications(vacancy)) {
      return res.status(404).json({ error: 'Vacancy is closed or does not exist.' });
    }

    if (!req.file) {
      return res
        .status(400)
        .json({ error: `Please attach your CV (PDF, DOC, or DOCX, max ${env.maxUploadMb} MB).` });
    }

    const { fullName, email, phone, coverNote } = req.body || {};
    if (!fullName || !email || !phone) {
      return res.status(400).json({ error: 'Full name, email, and phone are required.' });
    }

    cvFileId = await storeFile(BUCKETS.cvs, {
      buffer: req.file.buffer,
      filename: req.file.originalname,
      contentType: req.file.detectedMimeType,
      metadata: { vacancyId: vacancy._id },
    });

    const application = await Application.create({
      vacancyId: vacancy._id,
      fullName,
      email,
      phone,
      coverNote,
      cvFileId,
      cvOriginalName: req.file.originalname,
      cvMimeType: req.file.detectedMimeType,
      cvSize: req.file.size,
    });

    res.status(201).json({
      ok: true,
      applicationId: application._id,
      message: 'Application submitted successfully.',
    });
  } catch (err) {
    // Don't leave an orphaned CV behind if the application wasn't saved.
    if (cvFileId) await deleteFile(BUCKETS.cvs, cvFileId);
    next(err);
  }
});

export default router;
