import { useEffect, useState } from 'react';
import { Upload, Trash2, Copy, Search } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminRequest, uploadMedia } from '../../api/adminClient';

function Preview({ media, className, controls = false }) {
  const type = media.mimeType || '';
  if (type.startsWith('video/')) {
    return (
      <video
        src={media.url}
        controls={controls}
        preload="metadata"
        className={`${className} object-cover bg-slate-900`}
      />
    );
  }
  if (type === 'application/pdf') {
    return (
      <div className={`${className} flex items-center justify-center bg-slate-100 text-sm font-bold text-red-600`}>
        PDF
      </div>
    );
  }
  return (
    <img
      src={media.url}
      alt={media.alt || media.filename}
      loading="lazy"
      className={`${className} object-cover bg-slate-100`}
    />
  );
}

export default function MediaLibraryPage() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selected, setSelected] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadMedia = async (query = q, nextPage = 1) => {
    try {
      const qs = new URLSearchParams({ page: String(nextPage), limit: '60' });
      if (query.trim()) qs.set('q', query.trim());
      const res = await adminRequest(`/admin/media?${qs.toString()}`);
      const data = res?.data || [];
      setItems((prev) => {
        if (nextPage === 1) return data;
        const seen = new Set(prev.map((m) => m._id));
        return [...prev, ...data.filter((m) => !seen.has(m._id))];
      });
      setPage(nextPage);
      setTotal(res?.pagination?.total || 0);
    } catch (err) {
      setError(err.message || 'Không tải được thư viện media.');
    }
  };

  const loadMore = async () => {
    setLoadingMore(true);
    await loadMedia(q, page + 1);
    setLoadingMore(false);
  };

  useEffect(() => {
    loadMedia('');
  }, []);

  const handleUpload = async (files) => {
    if (!files?.length) return;
    setUploading(true);
    setError('');
    setMessage('');
    try {
      await uploadMedia(files);
      setMessage('Đã tải tệp lên thư viện.');
      await loadMedia();
    } catch (err) {
      setError(err.message || 'Tải tệp thất bại.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveMeta = async () => {
    if (!selected) return;
    setError('');
    setMessage('');
    try {
      await adminRequest(`/admin/media/${selected._id}`, {
        method: 'PATCH',
        body: {
          alt: selected.alt || '',
          caption: selected.caption || '',
          folder: selected.folder || 'general',
        },
      });
      setMessage('Đã lưu metadata media.');
      await loadMedia();
    } catch (err) {
      setError(err.message || 'Lưu metadata thất bại.');
    }
  };

  const handleDelete = async (id) => {
    setError('');
    setMessage('');
    try {
      await adminRequest(`/admin/media/${id}`, { method: 'DELETE' });
      setSelected(null);
      setMessage('Đã xóa tệp media.');
      await loadMedia();
    } catch (err) {
      setError(err.message || 'Không thể xóa tệp.');
    }
  };

  return (
    <AdminLayout title="Thư viện Media">
      {message && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          {message}
        </div>
      )}
      {error && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-3 items-center justify-between">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadMedia(q);
          }}
          className="flex gap-2"
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm tên tệp, alt, caption..."
            className="px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
          >
            <Search className="w-3.5 h-3.5" />
            Tìm
          </button>
        </form>

        <label className="inline-flex items-center gap-1.5 bg-blue-800 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer">
          <Upload className="w-4 h-4" />
          {uploading ? 'Đang tải...' : 'Tải tệp lên'}
          <input
            type="file"
            multiple
            className="hidden"
            onChange={(e) => handleUpload(e.target.files)}
          />
        </label>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-3">
          <div className="text-xs text-slate-500">
            Đang hiện {items.length}/{total} tệp
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {items.map((m) => (
              <button
                key={m._id}
                type="button"
                onClick={() => setSelected({ ...m })}
                className={`rounded-xl border overflow-hidden text-left bg-white transition ${
                  selected?._id === m._id
                    ? 'border-blue-600 ring-2 ring-blue-200'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <Preview media={m} className="w-full h-28" />
                <div className="p-2 text-[11px] truncate text-slate-600">{m.filename}</div>
              </button>
            ))}
          </div>
          {items.length < total && (
            <button
              type="button"
              disabled={loadingMore}
              onClick={loadMore}
              className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold disabled:opacity-60"
            >
              {loadingMore ? 'Đang tải...' : 'Tải thêm'}
            </button>
          )}
        </div>

        <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-sm">
          {selected ? (
            <>
              <Preview media={selected} className="w-full h-40 rounded-xl" controls />
              <button
                type="button"
                onClick={() => navigator.clipboard?.writeText(selected.url)}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold"
              >
                <Copy className="w-3.5 h-3.5" />
                Sao chép URL
              </button>
              <input
                value={selected.alt || ''}
                onChange={(e) => setSelected((p) => ({ ...p, alt: e.target.value }))}
                placeholder="Alt text (SEO)"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
              />
              <textarea
                rows={2}
                value={selected.caption || ''}
                onChange={(e) => setSelected((p) => ({ ...p, caption: e.target.value }))}
                placeholder="Chú thích (Caption)"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSaveMeta}
                  className="flex-1 bg-blue-800 hover:bg-blue-700 text-white py-2 rounded-xl text-xs font-semibold"
                >
                  Lưu
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(selected._id)}
                  className="px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600"
                  title="Xóa media"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="text-sm text-slate-500 py-8 text-center">
              Chọn một tệp bên trái để xem hoặc sửa alt &amp; caption.
            </div>
          )}
        </aside>
      </div>
    </AdminLayout>
  );
}