import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BellRing, Mail, Newspaper, Search, Star, X } from 'lucide-react';
import { apiRequest } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { PageHero } from '../../components/PageBlocks.jsx';
import NewsCard, { NewsCardSkeleton } from '../../components/NewsCard.jsx';
import { Reveal } from '../../components/Motion.jsx';
import { fallbackListing, formatDate, normalizePost, postPath } from '../../utils/news.js';

const PAGE_SIZE = 9;

export default function NewsPage() {
  const { settings } = useSite();
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [q, setQ] = useState('');
  const [data, setData] = useState({ featured: null, posts: [], total: 0, page: 1, pages: 1, categories: [] });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [offline, setOffline] = useState(false);
  const requestId = useRef(0);

  // Debounce the search box.
  useEffect(() => {
    const id = setTimeout(() => setQ(query.trim()), 350);
    return () => clearTimeout(id);
  }, [query]);

  const filtered = category !== 'All' || q !== '';

  const fetchPage = (page) => {
    const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
    if (category !== 'All') params.set('category', category);
    if (q) params.set('q', q);
    if (!filtered) params.set('withFeatured', '1');
    return apiRequest(`/api/public/news?${params}`);
  };

  useEffect(() => {
    const id = ++requestId.current;
    setLoading(true);
    fetchPage(1)
      .then((res) => {
        if (id !== requestId.current) return;
        setOffline(false);
        setData((prev) => ({
          ...res,
          featured: res.featured ? normalizePost(res.featured) : null,
          posts: (res.posts || []).map(normalizePost),
          // Keep the full category list visible while a filter narrows the results.
          categories: res.categories?.length ? res.categories : prev.categories,
        }));
      })
      .catch(() => {
        if (id !== requestId.current) return;
        setOffline(true);
        setData(fallbackListing({ category, q, withFeatured: !filtered }));
      })
      .finally(() => id === requestId.current && setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, q]);

  const loadMore = () => {
    setLoadingMore(true);
    fetchPage(data.page + 1)
      .then((res) =>
        setData((prev) => ({ ...prev, page: res.page, pages: res.pages, posts: [...prev.posts, ...res.posts.map(normalizePost)] }))
      )
      .catch(() => {})
      .finally(() => setLoadingMore(false));
  };

  const { featured, posts, total, categories } = data;
  const showFeatured = !filtered && featured;
  const empty = !loading && !showFeatured && posts.length === 0;
  const email = settings?.contacts?.email;

  return (
    <div className="bg-page">
      <PageHero
        badge="Newsroom"
        title="News &"
        accent="harvest updates"
        crumb="News"
        subtitle="Harvest windows, operational milestones, market outlooks and stories from our farming partners."
        image="/images/product-avocado.jpg"
      />

      <section className="py-14 sm:py-20">
        <div className="page-container">
          {/* Toolbar */}
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1" role="tablist" aria-label="News categories">
              {['All', ...categories].map((c) => {
                const on = category === c;
                return (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setCategory(c)}
                    className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      on ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                    }`}
                  >
                    {c === 'All' ? 'All stories' : c}
                  </button>
                );
              })}
            </div>
            <label className="relative block w-full lg:w-80">
              <span className="sr-only">Search news</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search news"
                className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-11 pr-10 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-royal-400 focus:ring-4 focus:ring-royal-100"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-navy-900"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </label>
          </div>

          {/* Featured story */}
          {loading && !filtered ? (
            <div className="mt-10 grid animate-pulse overflow-hidden rounded-[calc(2rem*var(--radius-scale))] border border-slate-100 lg:grid-cols-12">
              <div className="aspect-[16/10] bg-slate-100 lg:col-span-7 lg:aspect-auto lg:min-h-[440px]" />
              <div className="space-y-4 p-10 lg:col-span-5">
                <div className="h-3 w-40 rounded bg-slate-100" />
                <div className="h-8 w-full rounded bg-slate-100" />
                <div className="h-8 w-3/4 rounded bg-slate-100" />
                <div className="h-4 w-full rounded bg-slate-100" />
              </div>
            </div>
          ) : (
            showFeatured && (
              <Reveal className="mt-10">
                <Link
                  to={postPath(featured)}
                  className="group grid overflow-hidden rounded-[calc(2rem*var(--radius-scale))] border border-slate-200 bg-white shadow-card transition-shadow duration-500 hover:shadow-lift lg:grid-cols-12"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 lg:col-span-7 lg:aspect-auto lg:min-h-[460px]">
                    {featured.imageUrl && (
                      <img
                        src={featured.imageUrl}
                        alt={featured.imageAlt || ''}
                        className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                      />
                    )}
                    <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 shadow-sm">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> Featured story
                    </span>
                  </div>
                  <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-5 lg:p-12">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                      <span className="font-semibold uppercase tracking-wider text-royal-600">{featured.category}</span>
                      <span className="h-1 w-1 rounded-full bg-slate-300" />
                      <time dateTime={featured.publishedAt}>{formatDate(featured.publishedAt)}</time>
                      <span className="h-1 w-1 rounded-full bg-slate-300" />
                      <span>{featured.readMinutes} min read</span>
                    </div>
                    <h2 className="mt-4 text-2xl font-extrabold leading-[1.2] tracking-tight text-navy-900 transition-colors group-hover:text-royal-700 sm:text-[2rem]">
                      {featured.title}
                    </h2>
                    <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-[17px]">{featured.excerpt}</p>
                    <div className="mt-8 flex items-center justify-between gap-4 border-t border-slate-100 pt-6">
                      <span className="text-sm text-slate-500">
                        By <span className="font-semibold text-navy-900">{featured.author}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal-600">
                        Read the story <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            )
          )}

          {/* Latest */}
          <div className="mt-14 flex items-end justify-between gap-4">
            <h2 className="text-2xl font-extrabold tracking-tight text-navy-900">
              {q ? `Results for “${q}”` : category !== 'All' ? category : 'Latest stories'}
            </h2>
            {!loading && (
              <span className="text-sm text-slate-500">
                {total} {total === 1 ? 'article' : 'articles'}
              </span>
            )}
          </div>

          {loading ? (
            <div className="mt-8 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <NewsCardSkeleton key={i} />
              ))}
            </div>
          ) : empty ? (
            <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-slate-200 px-6 py-16 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
                <Newspaper className="h-7 w-7" />
              </span>
              <h3 className="mt-5 text-lg font-extrabold text-navy-900">
                {filtered ? 'No stories match your search' : 'No news published yet'}
              </h3>
              <p className="mt-2 max-w-sm text-sm text-slate-500">
                {filtered ? 'Try another keyword or category.' : 'Check back soon for harvest and company updates.'}
              </p>
              {filtered && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setCategory('All');
                  }}
                  className="btn-outline mt-6"
                >
                  Show all stories
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="mt-8 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
                {posts.map((post, i) => (
                  <Reveal key={post._id || post.slug} delay={(i % 3) * 80}>
                    <NewsCard post={post} />
                  </Reveal>
                ))}
              </div>
              {!offline && data.page < data.pages && (
                <div className="mt-14 flex justify-center">
                  <button type="button" onClick={loadMore} disabled={loadingMore} className="btn-outline px-8 disabled:opacity-60">
                    {loadingMore ? 'Loading…' : 'Load more stories'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Stay informed */}
      <section className="border-t border-slate-100 bg-slate-50/70 py-16 sm:py-20">
        <div className="page-container grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col justify-between gap-8 rounded-3xl bg-navy-950 p-8 text-white sm:p-10">
            <div>
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-cyan-300">
                <BellRing className="h-6 w-6" />
              </span>
              <h2 className="mt-6 text-2xl font-extrabold tracking-tight">Harvest window alerts</h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-300">
                Tell our export desk which products you buy and we will let you know when their season opens.
              </p>
            </div>
            <Link to="/contact" className="btn-glow w-fit">
              Request alerts <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="flex flex-col justify-between gap-8 rounded-3xl border border-slate-200 bg-white p-8 sm:p-10">
            <div>
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-royal-50 text-royal-600">
                <Mail className="h-6 w-6" />
              </span>
              <h2 className="mt-6 text-2xl font-extrabold tracking-tight text-navy-900">Media enquiries</h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                For interviews, company information or image requests, contact our communications team.
              </p>
            </div>
            {email ? (
              <a href={`mailto:${email}`} className="btn-outline w-fit">
                <Mail className="h-4 w-4" /> {email}
              </a>
            ) : (
              <Link to="/contact" className="btn-outline w-fit">
                Contact us <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
