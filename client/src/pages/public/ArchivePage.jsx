import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import HeaderNav from '../../components/public/HeaderNav';
import { notify } from '../../utils/notify';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api';

export default function ArchivePage({ type = 'post_type' }) {
  const { slug } = useParams();
  const [siteSetting, setSiteSetting] = useState(null);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ title: slug || 'Lưu trữ', description: '' });
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setPage(1);
  }, [type, slug]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([
      fetch(`${API_BASE}/public/site-setting`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch(`${API_BASE}/public/archive/${type}/${encodeURIComponent(slug || '')}?page=${page}`).then(
        async (r) => {
          const d = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(d?.message || `HTTP ${r.status}`);
          return d;
        }
      ),
    ])
      .then(([sRes, aRes]) => {
        if (!active) return;
        if (sRes?.data) setSiteSetting(sRes.data);
        setItems(aRes?.data || []);
        if (aRes?.meta) setMeta(aRes.meta);
        if (aRes?.pagination) setPagination(aRes.pagination);
        document.title = aRes?.meta?.title || slug || 'Lưu trữ';
      })
      .catch((err) => {
        if (!active) return;
        const msg = err?.message || 'Không tải được danh sách lưu trữ.';
        setError(msg);
        notify.error(msg, `archive-${type}-${slug}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [type, slug, page]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <HeaderNav siteSetting={siteSetting} />
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <header className="space-y-1">
          <h1 className="text-3xl font-extrabold text-slate-900">{meta.title}</h1>
          {meta.description && <p className="text-slate-600">{meta.description}</p>}
        </header>

        {loading && <div className="text-sm text-slate-500">Đang tải dữ liệu...</div>}
        {!loading && error && (
          <div className="bg-white rounded-2xl border border-red-200 p-6 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((p) => (
              <Link
                key={p._id}
                to={`/posts/${p.slug}`}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition"
              >
                {p.thumbnailUrl && (
                  <img
                    src={p.thumbnailUrl}
                    alt={p.title}
                    className="w-full h-44 object-cover bg-slate-100"
                  />
                )}
                <div className="p-4 space-y-1.5">
                  <h2 className="font-bold text-slate-900 line-clamp-2">{p.title}</h2>
                  {p.excerpt && (
                    <p className="text-xs text-slate-600 line-clamp-2">{p.excerpt}</p>
                  )}
                </div>
              </Link>
            ))}
            {items.length === 0 && (
              <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                Chưa có bài viết nào trong mục này.
              </div>
            )}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-4 py-2 rounded-xl border bg-white text-sm disabled:opacity-50"
            >
              Trước
            </button>
            <span className="px-3 py-2 text-sm">
              Trang {page} / {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-4 py-2 rounded-xl border bg-white text-sm disabled:opacity-50"
            >
              Sau
            </button>
          </div>
        )}
      </main>
    </div>
  );
}