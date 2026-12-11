import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { formatDate, postPath } from '../utils/news.js';

/** Editorial news card: image, category, date · read time, title and summary. */
export default function NewsCard({ post, className = '' }) {
  return (
    <Link to={postPath(post)} className={`group flex h-full flex-col ${className}`}>
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-slate-100">
        {post.imageUrl ? (
          <img
            src={post.imageUrl}
            alt={post.imageAlt || ''}
            className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-navy-900 to-royal-800 font-display text-lg font-extrabold text-white/80">
            {post.category}
          </div>
        )}
        <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-navy-900 opacity-0 shadow-sm transition-all duration-300 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-5 flex items-center gap-2 text-xs font-medium text-slate-500">
        <span className="font-semibold uppercase tracking-wider text-royal-600">{post.category}</span>
        <span className="h-1 w-1 rounded-full bg-slate-300" />
        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
        {post.readMinutes && (
          <>
            <span className="h-1 w-1 rounded-full bg-slate-300" />
            <span>{post.readMinutes} min read</span>
          </>
        )}
      </div>
      <h3 className="mt-3 text-xl font-extrabold leading-snug tracking-tight text-navy-900 transition-colors group-hover:text-royal-700">
        {post.title}
      </h3>
      <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-slate-600">{post.excerpt}</p>
    </Link>
  );
}

export function NewsCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[16/10] rounded-2xl bg-slate-100" />
      <div className="mt-5 h-3 w-40 rounded bg-slate-100" />
      <div className="mt-4 h-5 w-11/12 rounded bg-slate-100" />
      <div className="mt-2 h-5 w-2/3 rounded bg-slate-100" />
      <div className="mt-4 h-3 w-full rounded bg-slate-100" />
    </div>
  );
}
