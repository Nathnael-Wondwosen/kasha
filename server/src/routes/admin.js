import express from 'express';
import mongoose from 'mongoose';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import { logActivity } from '../utils/activityLogger.js';
import { BUCKETS, findFile, sendStoredFile, storeFile } from '../utils/fileStorage.js';
import { User, USER_ROLES } from '../models/User.js';
import { Product } from '../models/Product.js';
import { Service } from '../models/Service.js';
import { Project } from '../models/Project.js';
import { NewsPost } from '../models/NewsPost.js';
import { GalleryItem } from '../models/GalleryItem.js';
import { Vacancy } from '../models/Vacancy.js';
import { Application } from '../models/Application.js';
import { QuoteRequest, QUOTE_STATUSES } from '../models/QuoteRequest.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { ActivityLog } from '../models/ActivityLog.js';

const router = express.Router();
router.use(requireAuth);

// Overview KPIs
router.get('/overview', async (_req, res, next) => {
  try {
    const [
      newQuotes,
      totalQuotes,
      openVacancies,
      recentApplications,
      unreadMessages,
      latestQuotes,
      latestApplications,
    ] = await Promise.all([
      QuoteRequest.countDocuments({ status: 'new' }),
      QuoteRequest.countDocuments(),
      Vacancy.countDocuments({ status: 'open' }),
      Application.countDocuments({ status: 'new' }),
      ContactMessage.countDocuments({ status: 'unread' }),
      QuoteRequest.find().sort({ createdAt: -1 }).limit(5).populate('assignedTo', 'name email').lean(),
      Application.find().sort({ createdAt: -1 }).limit(5).populate('vacancyId', 'title').lean(),
    ]);

    res.json({
      counts: { newQuotes, totalQuotes, openVacancies, recentApplications, unreadMessages },
      latestQuotes,
      latestApplications,
    });
  } catch (err) {
    next(err);
  }
});

// Upload image for CMS (stored in GridFS, served publicly by /api/public/media/:id)
router.post('/upload', requireRole('content_editor'), uploadImage, async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image file provided' });
    const fileId = await storeFile(BUCKETS.media, {
      buffer: req.file.buffer,
      filename: req.file.originalname,
      contentType: req.file.detectedMimeType,
      metadata: { uploadedBy: req.user._id },
    });
    res.status(201).json({ url: `/api/public/media/${fileId}`, filename: req.file.originalname });
  } catch (err) {
    next(err);
  }
});

// Quote Requests (sales + super_admin)
router.get('/quotes', requireRole('sales'), async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status && status !== 'all' ? { status } : {};
    const quotes = await QuoteRequest.find(filter)
      .sort({ createdAt: -1 })
      .populate('assignedTo', 'name email role')
      .lean();
    res.json({ quotes });
  } catch (err) {
    next(err);
  }
});

router.patch('/quotes/:id', requireRole('sales'), async (req, res, next) => {
  try {
    const { status, internalNotes, assignedTo } = req.body || {};
    if (status && !QUOTE_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid quote status' });
    }
    const update = {};
    if (status !== undefined) update.status = status;
    if (internalNotes !== undefined) update.internalNotes = internalNotes;
    if (assignedTo !== undefined) update.assignedTo = assignedTo || null;

    const quote = await QuoteRequest.findByIdAndUpdate(req.params.id, update, { returnDocument: 'after' })
      .populate('assignedTo', 'name email')
      .lean();
    if (!quote) return res.status(404).json({ error: 'Quote request not found' });

    await logActivity({
      user: req.user,
      action: 'update',
      entityType: 'QuoteRequest',
      entityId: quote._id,
      summary: `Updated quote ${quote.referenceCode} (${quote.status})`,
    });

    res.json({ quote });
  } catch (err) {
    next(err);
  }
});

// Generic CRUD helper for content collections
function registerContentCrud(pathName, Model, entityType, sort = { createdAt: -1 }) {
  router.get(`/${pathName}`, requireRole('content_editor', 'sales'), async (_req, res, next) => {
    try {
      const items = await Model.find().sort(sort).lean();
      res.json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.post(`/${pathName}`, requireRole('content_editor'), async (req, res, next) => {
    try {
      const item = await Model.create(req.body);
      await logActivity({
        user: req.user,
        action: 'create',
        entityType,
        entityId: item._id,
        summary: `Created ${entityType}: ${item.name || item.title || item._id}`,
      });
      res.status(201).json({ item });
    } catch (err) {
      next(err);
    }
  });

  router.patch(`/${pathName}/:id`, requireRole('content_editor'), async (req, res, next) => {
    try {
      const item = await Model.findByIdAndUpdate(req.params.id, req.body, {
        returnDocument: 'after',
        runValidators: true,
      }).lean();
      if (!item) return res.status(404).json({ error: `${entityType} not found` });
      await logActivity({
        user: req.user,
        action: 'update',
        entityType,
        entityId: item._id,
        summary: `Updated ${entityType}: ${item.name || item.title || item._id}`,
      });
      res.json({ item });
    } catch (err) {
      next(err);
    }
  });

  router.delete(`/${pathName}/:id`, requireRole('content_editor'), async (req, res, next) => {
    try {
      const item = await Model.findByIdAndDelete(req.params.id).lean();
      if (!item) return res.status(404).json({ error: `${entityType} not found` });
      await logActivity({
        user: req.user,
        action: 'delete',
        entityType,
        entityId: req.params.id,
        summary: `Deleted ${entityType}: ${item.name || item.title || req.params.id}`,
      });
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });
}

registerContentCrud('products', Product, 'Product', { name: 1 });
registerContentCrud('services', Service, 'Service', { order: 1 });
registerContentCrud('projects', Project, 'Project', { createdAt: -1 });
registerContentCrud('news', NewsPost, 'NewsPost', { publishedAt: -1 });
registerContentCrud('gallery', GalleryItem, 'GalleryItem', { createdAt: -1 });

// Careers & Applications (hr + super_admin)
router.get('/vacancies', requireRole('hr'), async (_req, res, next) => {
  try {
    const vacancies = await Vacancy.find().sort({ createdAt: -1 }).lean();
    res.json({ vacancies });
  } catch (err) {
    next(err);
  }
});

router.post('/vacancies', requireRole('hr'), async (req, res, next) => {
  try {
    const vacancy = await Vacancy.create(req.body);
    await logActivity({
      user: req.user,
      action: 'create',
      entityType: 'Vacancy',
      entityId: vacancy._id,
      summary: `Posted vacancy: ${vacancy.title}`,
    });
    res.status(201).json({ vacancy });
  } catch (err) {
    next(err);
  }
});

router.patch('/vacancies/:id', requireRole('hr'), async (req, res, next) => {
  try {
    const vacancy = await Vacancy.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after' }).lean();
    if (!vacancy) return res.status(404).json({ error: 'Vacancy not found' });
    await logActivity({
      user: req.user,
      action: 'update',
      entityType: 'Vacancy',
      entityId: vacancy._id,
      summary: `Updated vacancy ${vacancy.title} (${vacancy.status})`,
    });
    res.json({ vacancy });
  } catch (err) {
    next(err);
  }
});

router.get('/applications', requireRole('hr'), async (_req, res, next) => {
  try {
    const applications = await Application.find()
      .sort({ createdAt: -1 })
      .populate('vacancyId', 'title department')
      .lean();
    res.json({ applications });
  } catch (err) {
    next(err);
  }
});

// CVs are personal data: HR-only, never cached, and every download is logged.
router.get('/applications/:id/cv', requireRole('hr'), async (req, res, next) => {
  try {
    const application = mongoose.isValidObjectId(req.params.id)
      ? await Application.findById(req.params.id).lean()
      : null;
    const file = application?.cvFileId ? await findFile(BUCKETS.cvs, application.cvFileId) : null;
    if (!file) return res.status(404).json({ error: 'CV not found' });

    await logActivity({
      user: req.user,
      action: 'download',
      entityType: 'Application',
      entityId: application._id,
      summary: `Downloaded CV of ${application.fullName}`,
    });

    await sendStoredFile(res, BUCKETS.cvs, file, {
      filename: application.cvOriginalName,
      contentType: application.cvMimeType,
      disposition: 'attachment',
      cacheControl: 'private, no-store',
    });
  } catch (err) {
    if (res.headersSent) return res.destroy(err);
    next(err);
  }
});

router.patch('/applications/:id', requireRole('hr'), async (req, res, next) => {
  try {
    const { status, hrNotes } = req.body || {};
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { ...(status ? { status } : {}), ...(hrNotes !== undefined ? { hrNotes } : {}) },
      { returnDocument: 'after' }
    )
      .populate('vacancyId', 'title')
      .lean();
    if (!application) return res.status(404).json({ error: 'Application not found' });
    await logActivity({
      user: req.user,
      action: 'update',
      entityType: 'Application',
      entityId: application._id,
      summary: `Updated application for ${application.fullName} (${application.status})`,
    });
    res.json({ application });
  } catch (err) {
    next(err);
  }
});

// Contact Messages
router.get('/messages', requireRole('sales', 'content_editor'), async (_req, res, next) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 }).lean();
    res.json({ messages });
  } catch (err) {
    next(err);
  }
});

router.patch('/messages/:id', requireRole('sales', 'content_editor'), async (req, res, next) => {
  try {
    const msg = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { returnDocument: 'after' }
    ).lean();
    if (!msg) return res.status(404).json({ error: 'Message not found' });
    res.json({ message: msg });
  } catch (err) {
    next(err);
  }
});

// Users & Roles (super_admin only)
router.get('/users', requireRole('super_admin'), async (_req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).lean();
    res.json({ users, roles: USER_ROLES });
  } catch (err) {
    next(err);
  }
});

router.post('/users', requireRole('super_admin'), async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    const passwordHash = await User.hashPassword(password);
    const user = await User.create({ name, email, passwordHash, role: role || 'content_editor' });
    await logActivity({
      user: req.user,
      action: 'create',
      entityType: 'User',
      entityId: user._id,
      summary: `Created staff user ${user.email} (${user.role})`,
    });
    res.status(201).json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role, active: user.active },
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/users/:id', requireRole('super_admin'), async (req, res, next) => {
  try {
    const { role, active, name } = req.body || {};
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { ...(role ? { role } : {}), ...(active !== undefined ? { active } : {}), ...(name ? { name } : {}) },
      { returnDocument: 'after' }
    ).lean();
    if (!user) return res.status(404).json({ error: 'User not found' });
    await logActivity({
      user: req.user,
      action: 'update',
      entityType: 'User',
      entityId: user._id,
      summary: `Updated user ${user.email}`,
    });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

// Site Settings & Page Text
router.get('/settings', requireRole('content_editor', 'super_admin'), async (_req, res, next) => {
  try {
    const settings = await SiteSettings.findOne({ singletonKey: 'primary' }).lean();
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

router.put('/settings', requireRole('content_editor', 'super_admin'), async (req, res, next) => {
  try {
    const settings = await SiteSettings.findOneAndUpdate(
      { singletonKey: 'primary' },
      { $set: req.body },
      { returnDocument: 'after', upsert: true }
    ).lean();

    await logActivity({
      user: req.user,
      action: 'update',
      entityType: 'SiteSettings',
      entityId: settings._id,
      summary: 'Updated site settings & page content',
    });

    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

// Activity Log
router.get('/activity', requireRole('super_admin'), async (_req, res, next) => {
  try {
    const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json({ logs });
  } catch (err) {
    next(err);
  }
});

export default router;
