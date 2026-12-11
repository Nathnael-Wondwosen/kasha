import { NewsPost, NEWS_LIMITS } from '../models/NewsPost.js';
import { httpError } from './httpError.js';

/** Filter for posts the public may see: published, and not scheduled for later. */
export function livePostFilter(now = new Date()) {
  return { published: true, publishedAt: { $lte: now } };
}

export function slugify(text = '') {
  return String(text)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, NEWS_LIMITS.slug)
    .replace(/-+$/g, '');
}

/** Returns `base`, or `base-2`, `base-3`… so the slug is unique (ignoring the post being edited). */
export async function uniqueSlug(base, excludeId) {
  const root = base || `post-${Date.now().toString(36)}`;
  let candidate = root;
  for (let n = 2; n < 500; n += 1) {
    const clash = await NewsPost.exists({ slug: candidate, ...(excludeId ? { _id: { $ne: excludeId } } : {}) });
    if (!clash) return candidate;
    candidate = `${root.slice(0, NEWS_LIMITS.slug - 5)}-${n}`;
  }
  return `${root.slice(0, NEWS_LIMITS.slug - 9)}-${Date.now().toString(36)}`;
}

// Images may be our own uploads / bundled assets (relative paths) or https URLs.
// Anything else (javascript:, data:, protocol-relative //host) is rejected.
const SAFE_IMAGE_URL = /^(\/(?!\/)[\w\-./%]*|https:\/\/[^\s"'<>]+)$/i;

function text(value, field, max, { required = false } = {}) {
  if (value === undefined || value === null) {
    if (required) throw httpError(400, `${field} is required.`);
    return undefined;
  }
  if (typeof value !== 'string') throw httpError(400, `${field} must be text.`);
  const trimmed = value.trim();
  if (required && !trimmed) throw httpError(400, `${field} is required.`);
  if (trimmed.length > max) throw httpError(400, `${field} must be ${max} characters or fewer.`);
  return trimmed;
}

/**
 * Validates an admin create/update payload and returns only the fields a post may have.
 * With `partial`, missing fields are left out (PATCH); otherwise required fields must be present.
 */
export function cleanNewsInput(body = {}, { partial = false } = {}) {
  const req = !partial;
  const out = {};

  const title = text(body.title, 'Title', NEWS_LIMITS.title, { required: req });
  if (title !== undefined) out.title = title;

  const excerpt = text(body.excerpt, 'Summary', NEWS_LIMITS.excerpt, { required: req });
  if (excerpt !== undefined) out.excerpt = excerpt;

  if (body.body !== undefined || req) {
    const content = text(body.body, 'Article body', NEWS_LIMITS.body, { required: req });
    if (content !== undefined) out.body = content.replace(/\r\n/g, '\n');
  }

  const category = text(body.category, 'Category', NEWS_LIMITS.category);
  if (category !== undefined) out.category = category || 'Company News';

  const author = text(body.author, 'Author', NEWS_LIMITS.author);
  if (author !== undefined) out.author = author || 'Kasha Export Desk';

  const imageAlt = text(body.imageAlt, 'Image description', NEWS_LIMITS.imageAlt);
  if (imageAlt !== undefined) out.imageAlt = imageAlt;

  const imageUrl = text(body.imageUrl, 'Cover image', 2048);
  if (imageUrl !== undefined) {
    if (imageUrl && !SAFE_IMAGE_URL.test(imageUrl)) {
      throw httpError(400, 'Cover image must be an uploaded image or an https:// link.');
    }
    out.imageUrl = imageUrl;
  }

  if (body.slug !== undefined) {
    if (typeof body.slug !== 'string') throw httpError(400, 'URL slug must be text.');
    out.slug = slugify(body.slug);
  }

  if (body.tags !== undefined) {
    const list = Array.isArray(body.tags) ? body.tags : String(body.tags).split(',');
    const tags = [...new Set(list.map((t) => String(t).trim()).filter(Boolean))];
    if (tags.length > NEWS_LIMITS.tags) throw httpError(400, `Use at most ${NEWS_LIMITS.tags} tags.`);
    if (tags.some((t) => t.length > NEWS_LIMITS.tag)) {
      throw httpError(400, `Each tag must be ${NEWS_LIMITS.tag} characters or fewer.`);
    }
    out.tags = tags;
  }

  for (const flag of ['published', 'featured']) {
    if (body[flag] !== undefined) {
      if (typeof body[flag] !== 'boolean') throw httpError(400, `${flag} must be true or false.`);
      out[flag] = body[flag];
    }
  }

  if (body.publishedAt !== undefined && body.publishedAt !== null && body.publishedAt !== '') {
    const date = new Date(body.publishedAt);
    if (Number.isNaN(date.getTime())) throw httpError(400, 'Publish date is not a valid date.');
    out.publishedAt = date;
  }

  return out;
}

export function readMinutes(body = '') {
  const words = String(body).trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** Public-safe shape of a post (drops internal fields, adds reading time). */
export function toPublicPost(post, { withBody = false } = {}) {
  if (!post) return post;
  const { body, __v, published, updatedAt, ...rest } = post;
  const shaped = { ...rest, readMinutes: readMinutes(body) };
  return withBody ? { ...shaped, body } : shaped;
}
