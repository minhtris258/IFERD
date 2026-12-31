import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { notify } from '../../utils/notify';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api';

export default function PreviewPage() {
  const { kind = 'posts', slug } = useParams();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [doc, setDoc] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const safeKind = kind === 'pages' ? 'pages' : 'posts';

    fetch(
      `${API_BASE}/public/preview/${safeKind}/${encodeURIComponent(slug || '')}?token=${encodeURIComponent(token)}`
    )
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d?.message || 'Không tải được bản xem trước');
        return d;
      })
      .then((res) => {
        if (!active) return;
        setDoc(res?.data || null);
        if (res?.data?.title) document.title = `[Preview] ${res.data.title}`;
      })
      .catch((err) => {
        if (!active) return;
        const msg = err?.message || 'Lỗi xem trước.';
        setError(msg);
        notify.error(msg, `preview-${safeKind}-${slug}`);
      });

    return () => {
      active = false;
    };
  }, [kind, slug, token]);

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 p-8">
        <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-red-200 p-6 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  if (!doc) {
    return <div className="min-h-screen bg-slate-50 p-8 text-sm text-slate-500">Đang tải bản xem trước...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-amber-400 text-slate-900 text-center py-2 text-xs font-bold">
        BẢN XEM TRƯỚC (PREVIEW) — Chưa xuất bản công khai
      </div>
      <article className="max-w-4xl mx-auto px-4 py-8 bg-white mt-6 rounded-2xl border border-slate-200 space-y-4 shadow-sm">
        {doc.thumbnailUrl && (
          <img
            src={doc.thumbnailUrl}
            alt={doc.title}
            className="w-full h-64 object-cover rounded-xl bg-slate-100"
          />
        )}
        <h1 className="text-3xl font-extrabold text-slate-900">{doc.title}</h1>
        {doc.excerpt && <p className="text-slate-600">{doc.excerpt}</p>}
        <div
          className="prose prose-slate max-w-none leading-relaxed"
          dangerouslySetInnerHTML={{ __html: doc.contentHtml || '' }}
        />
      </article>
    </div>
  );
}