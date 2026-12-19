import express from 'express';
import mongoose from 'mongoose';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import { logActivity } from '../utils/activityLogger.js';
import { BUCKETS, findFile, sendStoredFile, storeFile } from '../utils/fileStorage.js';
import { cleanNewsInput, slugify, uniqueSlug } from '../utils/news.js';
import { cleanTheme } from '../utils/theme.js';
import { httpError } from '../utils/httpError.js';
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

// Overview KPIs. Each block is only computed for roles that may see it.
const can = (user, ...roles) => user.role === 'super_admin' || roles.includes(user.role);
const WEEKS = 8;

router.get('/overview', async (req, res, next) => {
  try {
    const out = { counts: {} };
    const jobs = [];

    if (can(req.user, 'sales')) {
      const since = new Date();
      since.setHours(0, 0, 0, 0);
      since.setDate(since.getDate() - since.getDay() - (WEEKS - 1) * 7); // start of the week, WEEKS weeks back
      jobs.push(
        QuoteRequest.countDocuments({ status: 'new' }).then((n) => (out.counts.newQuotes = n)),
        QuoteRequest.countDocuments().then((n) => (out.counts.totalQuotes = n)),
        QuoteRequest.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]).then((rows) => {
          out.quotePipeline = Object.fromEntries(rows.map((r) => [r._id, r.count]));
        }),
        QuoteRequest.find({ createdAt: { $gte: since } }, { createdAt: 1 }).lean().then((rows) => {
          const weeks = Array.from({ length: WEEKS }, (_, i) => {
            const start = new Date(since);
            start.setDate(start.getDate() + i * 7);
            return { weekStart: start.toISOString(), count: 0 };
          });
          rows.forEach((q) => {
            const i = Math.floor((new Date(q.createdAt) - since) / (7 * 86400000));
            if (weeks[i]) weeks[i].count += 1;
          });
          out.quotesByWeek = weeks;
        }),
        QuoteRequest.find().sort({ createdAt: -1 }).limit(6).populate('assignedTo', 'name email').lean().then((r) => (out.latestQuotes = r)),
      );
    }
    if (can(req.user, 'sales', 'content_editor')) {
      jobs.push(
        ContactMessage.countDocuments({ status: 'unread' }).then((n) => (out.counts.unreadMessages = n)),
        ContactMessage.find().sort({ createdAt: -1 }).limit(5).lean().then((r) => (out.latestMessages = r)),
      );
    }
    if (can(req.user, 'hr')) {
      jobs.push(
        Vacancy.countDocuments({ status: 'open' }).then((n) => (out.counts.openVacancies = n)),
        Application.countDocuments({ status: 'new' }).then((n) => (out.counts.recentApplications = n)),
        Application.find().sort({ createdAt: -1 }).limit(5).populate('vacancyId', 'title').lean().then((r) => (out.latestApplications = r)),
      );
    }
    if (can(req.user, 'content_editor')) {
      const now = new Date();
      jobs.push(
        NewsPost.countDocuments({ published: true, publishedAt: { $lte: now } }).then((n) => (out.counts.liveNews = n)),
        NewsPost.countDocuments({ published: false }).then((n) => (out.counts.draftNews = n)),
        Product.countDocuments({ active: true }).then((n) => (out.counts.activeProducts = n)),
      );
    }

    await Promise.all(jobs);
    res.json(out);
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

// News (content_editor + super_admin). Dedicated routes rather than the generic CRUD helper:
// fields are validated and whitelisted, slugs are generated and kept unique.
router.get('/news', requireRole('content_editor'), async (_req, res, next) => {
  try {
    const items = await NewsPost.find().sort({ publishedAt: -1 }).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.post('/news', requireRole('content_editor'), async (req, res, next) => {
  try {
    const data = cleanNewsInput(req.body);
    data.slug = await uniqueSlug(data.slug || slugify(data.title));
    const item = await NewsPost.create(data);
    await logActivity({
      user: req.user,
      action: 'create',
      entityType: 'NewsPost',
      entityId: item._id,
      summary: `${item.published ? 'Published' : 'Drafted'} news: ${item.title}`,
    });
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
});

router.patch('/news/:id', requireRole('content_editor'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Article not found' });
    const data = cleanNewsInput(req.body, { partial: true });
    if (data.slug !== undefined) {
      data.slug = await uniqueSlug(data.slug || slugify(data.title || ''), req.params.id);
    }
    const item = await NewsPost.findByIdAndUpdate(req.params.id, data, {
      returnDocument: 'after',
      runValidators: true,
    }).lean();
    if (!item) return res.status(404).json({ error: 'Article not found' });
    await logActivity({
      user: req.user,
      action: 'update',
      entityType: 'NewsPost',
      entityId: item._id,
      summary: `Updated news: ${item.title}`,
    });
    res.json({ item });
  } catch (err) {
    next(err);
  }
});

router.delete('/news/:id', requireRole('content_editor'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Article not found' });
    const item = await NewsPost.findByIdAndDelete(req.params.id).lean();
    if (!item) return res.status(404).json({ error: 'Article not found' });
    await logActivity({
      user: req.user,
      action: 'delete',
      entityType: 'NewsPost',
      entityId: req.params.id,
      summary: `Deleted news: ${item.title}`,
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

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
    const vacancy = await Vacancy.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after', runValidators: true }).lean();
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
    if (role !== undefined && !USER_ROLES.includes(role)) return res.status(400).json({ error: 'Invalid role' });
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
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
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'User not found' });
    if (role !== undefined && !USER_ROLES.includes(role)) return res.status(400).json({ error: 'Invalid role' });
    if (active !== undefined && typeof active !== 'boolean') return res.status(400).json({ error: 'active must be true or false' });
    // Nobody can lock themselves out: no changing your own role or deactivating your own account.
    if (String(req.params.id) === String(req.user._id) && (role !== undefined || active === false)) {
      return res.status(400).json({ error: 'You cannot change your own role or deactivate your own account.' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { ...(role ? { role } : {}), ...(active !== undefined ? { active } : {}), ...(typeof name === 'string' && name.trim() ? { name: name.trim() } : {}) },
      { returnDocument: 'after', runValidators: true }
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

// Fields an admin may change through the general settings form. The theme has its own validated route.
const EDITABLE_SETTINGS = ['companyName', 'tagline', 'logoUrl', 'companyProfileUrl', 'contacts', 'socialLinks', 'seo', 'hero', 'keyFigures', 'certifications', 'about', 'topBar'];

// Top bar: whitelisted item types, plain text only (rendered as text, never HTML). Mirrors client/src/utils/topBar.js.
const TOP_BAR_TYPES = ['address', 'phone', 'email', 'whatsapp', 'hours', 'note'];
function cleanTopBar(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw httpError(400, 'topBar must be an object.');
  const items = Array.isArray(input.items) ? input.items : [];
  if (items.length > 6) throw httpError(400, 'The top bar can show at most 6 items.');
  return {
    enabled: input.enabled !== false,
    items: items.map((it) => {
      if (!it || !TOP_BAR_TYPES.includes(it.type)) throw httpError(400, 'Unknown top bar item type.');
      const text = typeof it.text === 'string' ? it.text.trim() : '';
      if (text.length > 120) throw httpError(400, 'Top bar items must be 120 characters or fewer.');
      if (!text && (it.type === 'hours' || it.type === 'note')) throw httpError(400, 'Working hours and notes need some text.');
      return { type: it.type, text, side: it.side === 'left' ? 'left' : 'right' };
    }),
  };
}

router.put('/settings', requireRole('content_editor', 'super_admin'), async (req, res, next) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const update = Object.fromEntries(EDITABLE_SETTINGS.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
    if (update.topBar !== undefined) update.topBar = cleanTopBar(update.topBar);
    const settings = await SiteSettings.findOneAndUpdate(
      { singletonKey: 'primary' },
      { $set: update },
      { returnDocument: 'after', upsert: true, runValidators: true }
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

// Appearance: brand colours, fonts and shape. Whitelisted values only (see utils/theme.js).
router.put('/settings/theme', requireRole('content_editor', 'super_admin'), async (req, res, next) => {
  try {
    const theme = cleanTheme(req.body);
    const set = Object.fromEntries(Object.entries(theme).map(([k, v]) => [`theme.${k}`, v]));
    const settings = await SiteSettings.findOneAndUpdate(
      { singletonKey: 'primary' },
      { $set: set },
      { returnDocument: 'after', upsert: true }
    ).lean();
    await logActivity({
      user: req.user,
      action: 'update',
      entityType: 'SiteSettings',
      entityId: settings._id,
      summary: `Updated site appearance${theme.preset ? ` (${theme.preset})` : ''}`,
    });
    res.json({ theme: settings.theme });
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
