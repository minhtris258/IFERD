import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import HeaderNav from '../../components/public/HeaderNav';
import { notify } from '../../utils/notify';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api';

export default function PageDetail() {
  const { slug } = useParams();
  const [siteSetting, setSiteSetting] = useState(null);
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([
      fetch(`${API_BASE}/public/site-setting`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(`${API_BASE}/public/pages/${encodeURIComponent(slug || '')}`).then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d?.message || 'Không tìm thấy trang');
        return d;
      }),
    ])
      .then(([sRes, pRes]) => {
        if (!active) return;
        if (sRes?.data) setSiteSetting(sRes.data);
        const doc = pRes?.data || null;
        setPage(doc);
        if (doc?.seo?.metaTitle || doc?.title) {
          document.title = doc.seo?.metaTitle || doc.title;
        }
      })
      .catch((err) => {
        if (!active) return;
        const msg = err?.message || 'Không tải được trang.';
        setError(msg);
        notify.error(msg, `page-detail-${slug}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const template = page?.template || 'default';
  const isBlank = template === 'blank';
  const isLanding = template === 'landing';
  const isSidebar = template === 'sidebar';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {!isBlank && <HeaderNav siteSetting={siteSetting} />}

      <main
        className={
          isBlank
            ? 'max-w-5xl mx-auto px-4 py-10'
            : isLanding
              ? 'max-w-6xl mx-auto px-4 py-8'
              : 'max-w-5xl mx-auto px-4 py-8'
        }
      >
        {!isBlank && (
          <div className="mb-5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              Về trang chủ
            </Link>
          </div>
        )}

        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500">
            Đang tải nội dung trang...
          </div>
        )}

        {!loading && error && (
          <div className="bg-white rounded-2xl border border-red-200 p-8 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && page && (
          <div className={isSidebar ? 'grid lg:grid-cols-12 gap-8 items-start' : ''}>
            <article
              className={`bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm ${
                isSidebar ? 'lg:col-span-8' : ''
              }`}
            >
              {page.thumbnailUrl && !isBlank && (
                <img
                  src={page.thumbnailUrl}
                  alt={page.title}
                  className={`w-full object-cover ${isLanding ? 'h-72 md:h-96' : 'h-60'}`}
                />
              )}

              <div className="p-6 md:p-10 space-y-6">
                <header className="space-y-2 border-b border-slate-100 pb-5">
                  <h1 className="text-2xl md:text-4xl font-extrabold text-slate-900">
                    {page.title}
                  </h1>
                  {page.excerpt && (
                    <p className="text-slate-600 text-base leading-relaxed">{page.excerpt}</p>
                  )}
                </header>

                <div
                  className="prose prose-slate max-w-none leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: page.contentHtml || '' }}
                />
              </div>
            </article>

            {isSidebar && (
              <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm lg:sticky lg:top-24">
                <h2 className="font-bold text-sm uppercase tracking-wide text-slate-700">
                  Thông tin trang
                </h2>
                <div className="text-xs text-slate-500 space-y-1.5">
                  <div>
                    Đường dẫn: <span className="font-mono text-slate-700">/pages/{page.slug}</span>
                  </div>
                  {page.publishedAt && (
                    <div>
                      Xuất bản: {new Date(page.publishedAt).toLocaleDateString('vi-VN')}
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        )}
      </main>
    </div>
  );
}