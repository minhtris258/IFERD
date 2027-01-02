import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Eye,
  ListOrdered,
  ChevronDown,
  Sparkles,
  BookOpen,
  ArrowUpRight,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import { iferdApi } from '../../api/iferdClient';
import { notify } from '../../utils/notify';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api';

function slugifyHeading(text = '') {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildTocAndHtml(contentHtml = '') {
  if (!contentHtml || typeof DOMParser === 'undefined') {
    return { toc: [], html: contentHtml || '' };
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(contentHtml, 'text/html');
  const headings = Array.from(doc.body.querySelectorAll('h2, h3, h4'));

  const counters = [0, 0, 0];
  const usedIds = new Map();
  const toc = [];

  for (const el of headings) {
    const level = Number(el.tagName.slice(1));
    const text = (el.textContent || '').trim();
    if (!text) continue;

    if (level === 2) {
      counters[0] += 1;
      counters[1] = 0;
      counters[2] = 0;
    } else if (level === 3) {
      if (counters[0] === 0) counters[0] = 1;
      counters[1] += 1;
      counters[2] = 0;
    } else {
      if (counters[0] === 0) counters[0] = 1;
      if (counters[1] === 0) counters[1] = 1;
      counters[2] += 1;
    }

    const number =
      level === 2
        ? `${counters[0]}`
        : level === 3
          ? `${counters[0]}.${counters[1]}`
          : `${counters[0]}.${counters[1]}.${counters[2]}`;

    const baseId = el.id || slugifyHeading(text) || `muc-${number.replace(/\./g, '-')}`;
    const count = usedIds.get(baseId) || 0;
    usedIds.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count + 1}`;

    el.id = id;
    el.style.scrollMarginTop = 'calc(var(--iferd-header-height, 112px) + 20px)';

    toc.push({ id, number, text, level });
  }

  return { toc, html: doc.body.innerHTML };
}

function normalizePostList(raw, currentSlug) {
  const list = Array.isArray(raw) ? raw : raw?.data || raw?.items || [];
  const seen = new Set();
  return list
    .filter((item) => item && (item.slug || item._id) && item.slug !== currentSlug)
    .filter((item) => {
      const key = item.slug || item._id;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function formatDate(dateStr) {
  if (!dateStr) return 'IFERD';
  const d = new Date(dateStr);
  return Number.isNaN(d.getTime()) ? 'IFERD' : d.toLocaleDateString('vi-VN');
}

function getHeaderOffset() {
  if (typeof document === 'undefined') return 112;
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--iferd-header-height');
  const parsed = parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 112;
}

export default function PostDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [suggestedPosts, setSuggestedPosts] = useState([]);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [activeHeadingId, setActiveHeadingId] = useState('');
  const [tocOpenMobile, setTocOpenMobile] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

  const articleRef = useRef(null);
  const jumpLockUntilRef = useRef(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    iferdApi
      .getPostBySlug(slug)
      .then(async (res) => {
        if (!active) return;
        if (res?.redirectTo) {
          const nextSlug = res.redirectTo.split('/').filter(Boolean).pop();
          if (nextSlug && nextSlug !== slug) {
            navigate(`/posts/${nextSlug}`, { replace: true });
            return;
          }
        }
        const currentPost = res?.data || null;
        setPost(currentPost);

        const embeddedRelated = normalizePostList(
          currentPost?.relatedPosts || currentPost?.similarPosts,
          slug
        );
        const embeddedSuggested = normalizePostList(
          currentPost?.suggestions || currentPost?.recommendedPosts,
          slug
        );

        const pool = [...embeddedRelated, ...embeddedSuggested];
        if (pool.length < 6) {
          try {
            const categorySlug =
              currentPost?.category?.slug ||
              currentPost?.categories?.[0]?.slug ||
              '';
            const query = categorySlug
              ? `limit=8&category=${encodeURIComponent(categorySlug)}`
              : 'limit=8';
            const resp = await fetch(`${API_BASE}/public/posts?${query}`);
            if (resp.ok) {
              const json = await resp.json().catch(() => ({}));
              const fetched = normalizePostList(json, slug);
              const existingKeys = new Set(pool.map((p) => p.slug || p._id));
              for (const item of fetched) {
                const k = item.slug || item._id;
                if (!existingKeys.has(k)) {
                  existingKeys.add(k);
                  pool.push(item);
                }
              }
            }
          } catch {
            // bỏ qua nếu endpoint gợi ý chưa bật
          }
        }

        if (!active) return;
        setSuggestedPosts(pool.slice(0, 5));
        setRelatedPosts(pool.slice(0, 6));
      })
      .catch((err) => {
        if (!active) return;
        const msg = err?.message || 'Không tìm thấy bài viết.';
        setError(msg);
        setSuggestedPosts([]);
        setRelatedPosts([]);
        notify.error(msg, `post-detail-${slug}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, navigate]);

  const { toc, html: processedHtml } = useMemo(
    () => buildTocAndHtml(post?.contentHtml || ''),
    [post?.contentHtml]
  );

  useEffect(() => {
    let rafId = 0;

    const syncScrollState = () => {
      rafId = 0;
      const offset = getHeaderOffset();
      const articleEl = articleRef.current;

      if (articleEl) {
        const rect = articleEl.getBoundingClientRect();
        const total = Math.max(1, articleEl.offsetHeight - window.innerHeight * 0.55);
        const passed = Math.min(total, Math.max(0, offset - rect.top));
        setReadProgress((passed / total) * 100);
      }

      if (!toc.length || Date.now() < jumpLockUntilRef.current) return;

      const threshold = offset + 36;
      let currentId = toc[0].id;

      for (const item of toc) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          currentId = item.id;
        } else {
          break;
        }
      }

      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        currentId = toc[toc.length - 1].id;
      }

      setActiveHeadingId((prev) => (prev === currentId ? prev : currentId));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(syncScrollState);
    };

    syncScrollState();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [toc, post]);

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/#news');
    }
  };

  const handleJumpToHeading = (e, id) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;

    setActiveHeadingId(id);
    setTocOpenMobile(false);
    jumpLockUntilRef.current = Date.now() + 700;

    const top = target.getBoundingClientRect().top + window.scrollY - (getHeaderOffset() + 16);
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    window.history.replaceState(null, '', `#${id}`);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/?q=${encodeURIComponent(searchQuery.trim())}#news`);
  };

  const hasToc = toc.length > 0;

  return (
    <PublicLayout
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onSearchSubmit={handleSearchSubmit}
      isRegisterOpen={isRegisterOpen}
      onOpenRegister={() => setIsRegisterOpen(true)}
      onCloseRegister={() => setIsRegisterOpen(false)}
    >
      {/* Thanh tiến trình đọc bám sát đáy header động */}
      <div
        style={{ top: 'var(--iferd-header-height, 112px)' }}
        className="sticky z-30 h-0.5 w-full bg-slate-200/80"
      >
        <div
          className="h-full bg-[#0f3b68] transition-[width] duration-150"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <div className="w-full max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-10 py-7 lg:py-9 space-y-10">
        {loading && (
          <div className="max-w-4xl mx-auto bg-white rounded-2xl p-8 border border-slate-200 text-sm text-slate-500">
            Đang tải bài viết...
          </div>
        )}

        {!loading && error && (
          <div className="max-w-4xl mx-auto bg-white rounded-2xl p-8 border border-red-200 text-sm text-red-700 space-y-4">
            <div>{error}</div>
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0f3b68] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Quay lại trang trước
            </button>
          </div>
        )}

        {!loading && !error && post && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 xl:gap-6 items-start">
              {/* Cột trái: Nút quay lại + Mục lục ghim cố định */}
              <aside
                style={{ top: 'calc(var(--iferd-header-height, 112px) + 16px)' }}
                className={`${
                  hasToc ? 'lg:col-span-3' : 'lg:col-span-2'
                } lg:sticky space-y-3`}
              >
                <button
                  type="button"
                  onClick={handleBack}
                  className="w-full lg:w-auto inline-flex items-center justify-center lg:justify-start gap-2 rounded-xl bg-white border border-slate-200 px-3.5 py-2 text-sm font-semibold text-[#0f3b68] shadow-sm hover:bg-slate-50 hover:border-slate-300 transition cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  <span>Quay lại</span>
                </button>

                {hasToc && (
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setTocOpenMobile((prev) => !prev)}
                      className="w-full px-4 py-3 flex items-center justify-between text-left border-b border-slate-100 hover:bg-slate-50 transition cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0f3b68]">
                        <ListOrdered className="w-4 h-4 shrink-0" />
                        Mục lục ({toc.length})
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 lg:hidden transition-transform ${
                          tocOpenMobile ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <nav
                      aria-label="Mục lục bài viết"
                      style={{ maxHeight: 'calc(100dvh - var(--iferd-header-height, 112px) - 7rem)' }}
                      className={`${tocOpenMobile ? 'block' : 'hidden'} lg:block p-2 overflow-y-auto`}
                    >
                      <ul className="space-y-0.5 text-[13px]">
                        {toc.map((item) => {
                          const isActive = activeHeadingId === item.id;
                          const indentClass =
                            item.level === 3 ? 'pl-5' : item.level === 4 ? 'pl-7' : 'pl-2.5';

                          return (
                            <li key={item.id}>
                              <a
                                href={`#${item.id}`}
                                onClick={(e) => handleJumpToHeading(e, item.id)}
                                aria-current={isActive ? 'location' : undefined}
                                className={`flex items-start gap-2 rounded-xl pr-2.5 py-2 transition ${indentClass} ${
                                  isActive
                                    ? 'bg-sky-50 text-[#0f3b68] font-bold ring-1 ring-sky-200/80'
                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                }`}
                              >
                                <span
                                  className={`shrink-0 text-xs font-extrabold mt-0.5 ${
                                    isActive ? 'text-[#0f3b68]' : 'text-slate-400'
                                  }`}
                                >
                                  {item.number}.
                                </span>
                                <span className="leading-snug">{item.text}</span>
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    </nav>
                  </div>
                )}
              </aside>

              {/* Cột giữa: Nội dung bài viết */}
              <article
                ref={articleRef}
                className={`${
                  hasToc ? 'lg:col-span-6' : 'lg:col-span-7'
                } bg-white rounded-2xl p-6 sm:p-8 xl:p-10 shadow-sm border border-slate-200 min-w-0`}
              >
                <h1 className="text-2xl md:text-3xl xl:text-4xl font-extrabold text-slate-900 leading-tight mb-4">
                  {post.title}
                </h1>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pb-6 mb-6 border-b border-slate-100">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(post.publishedAt)}
                  </span>
                  {typeof post.views === 'number' && (
                    <span className="inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      {post.views} lượt xem
                    </span>
                  )}
                </div>
                <div
                  className="prose prose-slate max-w-none text-slate-700 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: processedHtml }}
                />
              </article>

              {/* Cột phải: Đề xuất */}
              <aside
                style={{ top: 'calc(var(--iferd-header-height, 112px) + 16px)' }}
                className="lg:col-span-3 lg:sticky bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0f3b68]">
                    <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                    Đề xuất
                  </h2>
                  <Link
                    to="/#news"
                    className="text-xs font-semibold text-[#0f3b68] hover:underline"
                  >
                    Tất cả
                  </Link>
                </div>

                {suggestedPosts.length > 0 ? (
                  <ul className="space-y-2.5">
                    {suggestedPosts.map((item, idx) => (
                      <li key={item._id || item.slug || idx}>
                        <Link
                          to={`/posts/${item.slug}`}
                          className="group flex items-start gap-3 rounded-xl p-2 -mx-2 hover:bg-slate-50 transition"
                        >
                          <span className="w-6 h-6 rounded-lg bg-slate-100 text-[#0f3b68] group-hover:bg-[#0f3b68] group-hover:text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 transition-colors">
                            {idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-[13px] font-semibold text-slate-800 group-hover:text-[#0f3b68] line-clamp-2 leading-snug transition-colors">
                              {item.title}
                            </div>
                            <div className="text-[11px] text-slate-400 mt-1">
                              {formatDate(item.publishedAt)}
                            </div>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Chưa có bài viết đề xuất bổ sung.
                  </p>
                )}
              </aside>
            </div>

            {/* Phía dưới: Các bài viết tương tự */}
            <section
              aria-labelledby="similar-posts-heading"
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-sky-50 text-[#0f3b68] flex items-center justify-center">
                    <BookOpen className="w-4 h-4" />
                  </span>
                  <div>
                    <h2
                      id="similar-posts-heading"
                      className="text-lg sm:text-xl font-extrabold text-[#0f3b68]"
                    >
                      Các bài viết tương tự
                    </h2>
                    <p className="text-xs text-slate-500">
                      Cùng chuyên mục và chủ đề liên quan đến bài đang đọc
                    </p>
                  </div>
                </div>
                <Link
                  to="/#news"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0f3b68] hover:underline"
                >
                  <span>Xem thêm tin tức</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {relatedPosts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {relatedPosts.map((item, idx) => (
                    <Link
                      key={item._id || item.slug || idx}
                      to={`/posts/${item.slug}`}
                      className="group rounded-2xl border border-slate-200/90 bg-slate-50/50 hover:bg-white hover:border-[#0f3b68]/40 hover:shadow-md overflow-hidden transition flex flex-col"
                    >
                      {item.coverImage || item.thumbnail || item.image ? (
                        <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100">
                          <img
                            src={item.coverImage || item.thumbnail || item.image}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      ) : null}
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div className="space-y-1.5">
                          <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#0f3b68] line-clamp-2 leading-snug transition-colors">
                            {item.title}
                          </h3>
                          {(item.excerpt || item.summary) && (
                            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                              {item.excerpt || item.summary}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-200/70">
                          <span>{formatDate(item.publishedAt)}</span>
                          <span className="font-semibold text-[#0f3b68] inline-flex items-center gap-0.5">
                            Đọc tiếp <ArrowUpRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  Hiện chưa có bài viết tương tự nào khác.
                </p>
              )}
            </section>
          </>
        )}
      </div>
    </PublicLayout>
  );
}