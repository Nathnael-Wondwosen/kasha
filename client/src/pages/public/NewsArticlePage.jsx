import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ChevronRight, Clock3, Link2, Mail } from 'lucide-react';
import { apiRequest } from '../../services/api.js';
import ArticleBody from '../../components/ArticleBody.jsx';
import NewsCard from '../../components/NewsCard.jsx';
import { CtaBand } from '../../components/PageBlocks.jsx';
import { fallbackArticle, formatDate, normalizePost, shareLinks } from '../../utils/news.js';

function ShareButton({ href, label, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:border-navy-900 hover:bg-navy-900 hover:text-white"
    >
      {children}
    </a>
  );
}

/** Dark header band shared by the loaded, loading and not-found states (keeps the navbar legible). */
function HeaderBand({ children }) {
  return (
    <header className="relative isolate overflow-hidden bg-navy-950 text-white">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <div className="bg-grid-pattern absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-royal-600/25 blur-[110px]" />
      </div>
      {children}
    </header>
  );
}

export default function NewsArticlePage() {
  const { slug } = useParams();
  const [state, setState] = useState({ status: 'loading', post: null, related: [] });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading', post: null, related: [] });
    apiRequest(`/api/public/news/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (cancelled) return;
        setState({ status: 'ready', post: normalizePost(res.post), related: (res.related || []).map(normalizePost) });
      })
      .catch((err) => {
        if (cancelled) return;
        // API unreachable: fall back to the bundled sample articles.
        const fb = /not found/i.test(err.message) ? null : fallbackArticle(slug);
        setState(fb ? { status: 'ready', ...fb } : { status: 'missing', post: null, related: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const { status, post, related } = state;

  useEffect(() => {
    if (!post) return undefined;
    const previous = document.title;
    document.title = `${post.title} | News`;
    return () => {
      document.title = previous;
    };
  }, [post]);

  if (status === 'loading') {
    return (
      <div className="bg-page">
        <HeaderBand>
          <div className="mx-auto max-w-4xl animate-pulse px-4 pb-40 pt-36 sm:px-6">
            <div className="h-3 w-48 rounded bg-white/10" />
            <div className="mt-8 h-10 w-full rounded bg-white/10" />
            <div className="mt-3 h-10 w-2/3 rounded bg-white/10" />
            <div className="mt-6 h-4 w-3/4 rounded bg-white/10" />
          </div>
        </HeaderBand>
      </div>
    );
  }

  if (status === 'missing') {
    return (
      <div className="bg-page">
        <HeaderBand>
          <div className="mx-auto max-w-3xl px-4 pb-24 pt-40 text-center sm:px-6">
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">404</span>
            <h1 className="mt-4 text-[2rem] font-extrabold tracking-tight sm:text-[2.5rem]">Article not found</h1>
            <p className="mt-4 text-slate-300">This story may have been moved or unpublished.</p>
            <Link to="/news" className="btn-glow mt-8">
              <ArrowLeft className="h-4 w-4" /> Back to the newsroom
            </Link>
          </div>
        </HeaderBand>
      </div>
    );
  }

  const url = typeof window !== 'undefined' ? window.location.href : '';
  const share = shareLinks(url, post.title);
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable: ignore */
    }
  };

  return (
    <div className="bg-page">
      <HeaderBand>
        <div className={`mx-auto max-w-4xl px-4 pt-28 sm:px-6 sm:pt-32 ${post.imageUrl ? 'pb-32 sm:pb-44' : 'pb-14 sm:pb-16'}`}>
          <nav className="animate-fade-up flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-300/80" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to="/news" className="hover:text-white">
              News
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-cyan-300">{post.category}</span>
          </nav>
          <h1
            className="animate-fade-up mt-5 text-[2rem] font-extrabold leading-[1.15] tracking-tight sm:text-[2.5rem] lg:text-[2.75rem]"
            style={{ animationDelay: '80ms' }}
          >
            {post.title}
          </h1>
          <p className="animate-fade-up mt-5 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-[17px]" style={{ animationDelay: '160ms' }}>
            {post.excerpt}
          </p>
          <div
            className="animate-fade-up mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-300"
            style={{ animationDelay: '240ms' }}
          >
            <span className="inline-flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 font-display text-sm font-extrabold text-white ring-1 ring-white/20">
                {post.author.charAt(0)}
              </span>
              <span className="font-semibold text-white">{post.author}</span>
            </span>
            <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, { day: 'numeric', month: 'long', year: 'numeric' })}</time>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="h-4 w-4" /> {post.readMinutes} min read
            </span>
          </div>
        </div>
      </HeaderBand>

      {post.imageUrl && (
        <div className="relative z-10 mx-auto -mt-24 max-w-5xl px-4 sm:-mt-36 sm:px-6">
          <figure>
            <img
              src={post.imageUrl}
              alt={post.imageAlt || post.title}
              className="aspect-[16/9] w-full rounded-[calc(1.75rem*var(--radius-scale))] object-cover shadow-lift"
            />
            {post.imageAlt && <figcaption className="mt-3 text-center text-sm text-slate-500">{post.imageAlt}</figcaption>}
          </figure>
        </div>
      )}

      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        <ArticleBody body={post.body} />

        <div className="mt-14 flex flex-col gap-6 border-t border-slate-200 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                #{tag}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="mr-1 text-sm font-medium text-slate-500">Share</span>
            <ShareButton href={share.linkedin} label="Share on LinkedIn">
              <span className="text-xs font-bold">in</span>
            </ShareButton>
            <ShareButton href={share.x} label="Share on X">
              <span className="text-xs font-bold">X</span>
            </ShareButton>
            <ShareButton href={share.whatsapp} label="Share on WhatsApp">
              <span className="text-[10px] font-bold">WA</span>
            </ShareButton>
            <a
              href={share.email}
              aria-label="Share by email"
              title="Share by email"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:border-navy-900 hover:bg-navy-900 hover:text-white"
            >
              <Mail className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={copyLink}
              aria-label="Copy link"
              title={copied ? 'Copied' : 'Copy link'}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:border-navy-900 hover:bg-navy-900 hover:text-white"
            >
              {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <Link to="/news" className="link-arrow mt-10">
          <ArrowLeft className="h-4 w-4" /> Back to the newsroom
        </Link>
      </div>

      {related.length > 0 && (
        <section className="border-t border-slate-100 bg-slate-50/70 py-16 sm:py-20">
          <div className="page-container">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">More from the newsroom</h2>
              <Link to="/news" className="link-arrow hidden sm:inline-flex">
                All news <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <NewsCard key={r._id || r.slug} post={r} />
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand />
    </div>
  );
}
