import { FALLBACK_POSTS } from '../data/fallbackData.js';

export function formatDate(d, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!d) return '';
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-GB', opts);
}

export function readMinutes(body = '') {
  const words = String(body).trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** Gives API posts and bundled fallback posts the same shape. */
export function normalizePost(p) {
  if (!p) return p;
  return {
    ...p,
    publishedAt: p.publishedAt || p.date || p.createdAt,
    readMinutes: p.readMinutes || readMinutes(p.body || p.excerpt),
    author: p.author || 'Kasha Export Desk',
    tags: p.tags || [],
  };
}

export const postPath = (p) => `/news/${p.slug || p._id}`;

/** Offline fallback for the newsroom listing, mirroring the API response. */
export function fallbackListing({ category = 'All', q = '', withFeatured = false } = {}) {
  const all = FALLBACK_POSTS.map(normalizePost);
  const featured = withFeatured ? all.find((p) => p.featured) || all[0] : null;
  const needle = q.trim().toLowerCase();
  const posts = all.filter(
    (p) =>
      p !== featured &&
      (category === 'All' || p.category === category) &&
      (!needle || `${p.title} ${p.excerpt} ${(p.tags || []).join(' ')}`.toLowerCase().includes(needle))
  );
  return {
    featured,
    posts,
    total: posts.length,
    page: 1,
    pages: 1,
    categories: [...new Set(all.map((p) => p.category))].sort(),
  };
}

export function fallbackArticle(slug) {
  const all = FALLBACK_POSTS.map(normalizePost);
  const post = all.find((p) => p.slug === slug || p._id === slug);
  if (!post) return null;
  const related = [
    ...all.filter((p) => p !== post && p.category === post.category),
    ...all.filter((p) => p !== post && p.category !== post.category),
  ].slice(0, 3);
  return { post, related };
}

export function shareLinks(url, title) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  return {
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    x: `https://twitter.com/intent/tweet?url=${u}&text=${t}`,
    whatsapp: `https://wa.me/?text=${t}%20${u}`,
    email: `mailto:?subject=${t}&body=${u}`,
  };
}
