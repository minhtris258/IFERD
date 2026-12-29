import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, CheckCircle, Upload, ExternalLink, ArrowLeft, Eye } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import RichTextEditor from '../../components/admin/RichTextEditor';
import { adminRequest, uploadMedia } from '../../api/adminClient';

const EMPTY_FORM = {
  title: '',
  slug: '',
  excerpt: '',
  contentHtml: '',
  thumbnailUrl: '',
  parentId: '',
  order: 0,
  template: 'default',
  status: 'draft',
  visibility: 'public',
  seo: { metaTitle: '', metaDescription: '' },
};

export default function PageEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [previewing, setPreviewing] = useState(false);
  const [allPages, setAllPages] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    adminRequest('/admin/pages')
      .then((res) => {
        if (active) setAllPages(res?.data || []);
      })
      .catch(() => {});

    if (isEdit) {
      adminRequest(`/admin/pages/${id}`)
        .then((res) => {
          const p = res?.data;
          if (!active || !p) return;
          setForm({
            title: p.title || '',
            slug: p.slug || '',
            excerpt: p.excerpt || '',
            contentHtml: p.contentHtml || '',
            thumbnailUrl: p.thumbnailUrl || '',
            parentId: p.parentId ? String(p.parentId) : '',
            order: p.order ?? 0,
            template: p.template || 'default',
            status: p.status || 'draft',
            visibility: p.visibility || 'public',
            seo: {
              metaTitle: p.seo?.metaTitle || '',
              metaDescription: p.seo?.metaDescription || '',
            },
          });
        })
        .catch((err) => {
          if (active) setError(err.message || 'Không tải được trang.');
        });
    }

    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const parentOptions = useMemo(
    () => allPages.filter((p) => String(p._id) !== String(id || '')),
    [allPages, id]
  );

  const handleThumbUpload = async (files) => {
    if (!files?.length) return;
    setUploading(true);
    setError('');
    try {
      const uploaded = await uploadMedia(files);
      if (uploaded[0]?.url) {
        setForm((prev) => ({ ...prev, thumbnailUrl: uploaded[0].url }));
      }
    } catch (err) {
      setError(err.message || 'Tải ảnh thất bại.');
    } finally {
      setUploading(false);
    }
  };

  const handlePreview = async () => {
    if (!isEdit) {
      setError('Vui lòng lưu bản nháp trước khi xem trước.');
      return;
    }
    setPreviewing(true);
    setError('');
    try {
      const res = await adminRequest(`/admin/pages/${id}/preview-token`, { method: 'POST' });
      const url = res?.data?.url;
      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        setError('Không nhận được đường dẫn xem trước.');
      }
    } catch (err) {
      setError(err.message || 'Không tạo được link xem trước.');
    } finally {
      setPreviewing(false);
    }
  };

  const handleSave = async (nextStatus) => {
    if (!form.title.trim()) {
      setError('Vui lòng nhập tiêu đề trang.');
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        slug: form.slug.trim() || undefined,
        parentId: form.parentId || null,
        order: Number(form.order) || 0,
        status: nextStatus || form.status,
      };

      let saved = null;
      if (isEdit) {
        const res = await adminRequest(`/admin/pages/${id}`, {
          method: 'PATCH',
          body: payload,
        });
        saved = res?.data;
      } else {
        const res = await adminRequest('/admin/pages', {
          method: 'POST',
          body: payload,
        });
        saved = res?.data;
      }

      if (saved) {
        setForm((prev) => ({
          ...prev,
          slug: saved.slug || prev.slug,
          status: saved.status || payload.status,
        }));
        setMessage(
          payload.status === 'published' ? 'Đã xuất bản trang.' : 'Đã lưu bản nháp trang.'
        );
        if (!isEdit && saved._id) {
          navigate(`/admin/pages/${saved._id}/edit`, { replace: true });
        }
      }
    } catch (err) {
      setError(err.message || 'Lưu trang thất bại.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title={isEdit ? 'Chỉnh sửa Trang' : 'Thêm Trang mới'}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/admin/pages')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Danh sách trang
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {isEdit && (
            <button
              type="button"
              disabled={previewing}
              onClick={handlePreview}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-1.5 rounded-lg disabled:opacity-60"
            >
              <Eye className="w-3.5 h-3.5" />
              {previewing ? 'Đang mở...' : 'Xem trước bản nháp'}
            </button>
          )}

          {form.slug && form.status === 'published' && (
            <a
              href={`/pages/${form.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
            >
              Xem trang công khai
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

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

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
            <input
              required
              type="text"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Tiêu đề trang *"
              className="w-full px-4 py-3 border border-slate-300 rounded-xl text-base font-semibold outline-none focus:border-blue-600"
            />
            <input
              type="text"
              value={form.slug}
              onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
              placeholder="Slug (tự sinh nếu để trống)"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm text-slate-600 outline-none focus:border-blue-600"
            />
            <textarea
              rows={2}
              value={form.excerpt}
              onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
              placeholder="Mô tả ngắn (Excerpt)"
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm outline-none focus:border-blue-600"
            />
            <RichTextEditor
              value={form.contentHtml}
              onChange={(html) => setForm((p) => ({ ...p, contentHtml: html }))}
              placeholder="Soạn nội dung trang..."
            />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
            <h3 className="font-bold text-sm text-slate-800">SEO</h3>
            <input
              type="text"
              value={form.seo.metaTitle}
              onChange={(e) =>
                setForm((p) => ({ ...p, seo: { ...p.seo, metaTitle: e.target.value } }))
              }
              placeholder="Meta Title"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <textarea
              rows={2}
              value={form.seo.metaDescription}
              onChange={(e) =>
                setForm((p) => ({ ...p, seo: { ...p.seo, metaDescription: e.target.value } }))
              }
              placeholder="Meta Description"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
            />
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
            <div className="text-xs font-bold uppercase text-slate-500">
              Trạng thái: <span className="text-blue-700">{form.status}</span>
            </div>

            <select
              value={form.visibility}
              onChange={(e) => setForm((p) => ({ ...p, visibility: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
            >
              <option value="public">Công khai (public)</option>
              <option value="private">Riêng tư (private)</option>
            </select>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave('draft')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 border border-slate-300 hover:bg-slate-50 py-2.5 rounded-xl text-xs font-semibold"
              >
                <Save className="w-3.5 h-3.5" />
                Lưu nháp
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave('published')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-600 text-white py-2.5 rounded-xl text-xs font-bold"
              >
                <CheckCircle className="w-4 h-4" />
                Xuất bản
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
            <h3 className="font-bold text-sm text-slate-800">Thuộc tính trang</h3>

            <label className="block text-xs text-slate-600 space-y-1">
              <span>Trang cha</span>
              <select
                value={form.parentId}
                onChange={(e) => setForm((p) => ({ ...p, parentId: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
              >
                <option value="">Không có (Trang gốc)</option>
                {parentOptions.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs text-slate-600 space-y-1">
              <span>Giao diện (Template)</span>
              <select
                value={form.template}
                onChange={(e) => setForm((p) => ({ ...p, template: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
              >
                <option value="default">Mặc định (default)</option>
                <option value="landing">Landing toàn chiều rộng (landing)</option>
                <option value="sidebar">Có thanh bên mục lục (sidebar)</option>
                <option value="blank">Trắng hoàn toàn (blank)</option>
              </select>
            </label>

            <label className="block text-xs text-slate-600 space-y-1">
              <span>Thứ tự sắp xếp</span>
              <input
                type="number"
                value={form.order}
                onChange={(e) => setForm((p) => ({ ...p, order: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
              />
            </label>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
            <h3 className="font-bold text-sm text-slate-800">Ảnh đại diện</h3>
            {form.thumbnailUrl && (
              <img
                src={form.thumbnailUrl}
                alt={form.title || 'Thumbnail'}
                className="w-full h-36 object-cover rounded-xl"
              />
            )}
            <label className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              {uploading ? 'Đang tải...' : 'Tải ảnh đại diện'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleThumbUpload(e.target.files)}
              />
            </label>
          </div>
        </aside>
      </div>
    </AdminLayout>
  );
}