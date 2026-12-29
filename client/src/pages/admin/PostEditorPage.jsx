import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, Send, Upload, CheckCircle } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminRequest, uploadMedia } from '../../api/adminClient';
import RichTextEditor from '../../components/admin/RichTextEditor';

export default function PostEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: '',
    slug: '',
    postType: 'news',
    departmentCode: 'DEPT_EDU_RESEARCH',
    blockCode: 'SCIENCE',
    categoryIds: [],
    excerpt: '',
    contentHtml: '',
    thumbnailUrl: '',
    status: 'draft',
    seo: { metaTitle: '', metaDescription: '' },
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    adminRequest('/admin/categories')
      .then((res) => {
        if (active) setCategories(res?.data || []);
      })
      .catch(() => {});

    if (isEdit) {
      adminRequest(`/admin/posts/${id}`)
        .then((res) => {
          const p = res?.data;
          if (!active || !p) return;
          setForm({
            title: p.title || '',
            slug: p.slug || '',
            postType: p.postType || 'news',
            departmentCode: p.departmentCode || 'DEPT_EDU_RESEARCH',
            blockCode: p.blockCode || 'SCIENCE',
            categoryIds: (p.categoryIds || []).map((c) => (typeof c === 'string' ? c : c._id)),
            excerpt: p.excerpt || '',
            contentHtml: p.contentHtml || '',
            thumbnailUrl: p.thumbnailUrl || '',
            status: p.status || 'draft',
            seo: {
              metaTitle: p.seo?.metaTitle || '',
              metaDescription: p.seo?.metaDescription || '',
            },
          });
        })
        .catch((err) => {
          if (active) setError(err.message);
        });
    }

    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const toggleCategory = (catId) => {
    setForm((prev) => {
      const exists = prev.categoryIds.includes(catId);
      return {
        ...prev,
        categoryIds: exists
          ? prev.categoryIds.filter((x) => x !== catId)
          : [...prev.categoryIds, catId],
      };
    });
  };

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
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const savePost = async ({ autosave = false, workflowAction = '' } = {}) => {
    if (!form.title.trim()) {
      setError('Vui lòng nhập tiêu đề bài viết.');
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');
    try {
      let currentId = id;
      const payload = {
        ...form,
        title: form.title.trim(),
        slug: form.slug.trim() || undefined,
      };

      if (currentId) {
        const q = autosave ? '?autosave=true' : '';
        await adminRequest(`/admin/posts/${currentId}${q}`, { method: 'PATCH', body: payload });
      } else {
        const created = await adminRequest('/admin/posts', { method: 'POST', body: payload });
        currentId = created?.data?._id;
      }

      if (workflowAction && currentId) {
        const wf = await adminRequest(`/admin/posts/${currentId}/workflow`, {
          method: 'POST',
          body: { action: workflowAction },
        });
        setForm((prev) => ({ ...prev, status: wf?.data?.status || prev.status }));
      }

      setMessage(autosave ? 'Đã tự động lưu bản nháp.' : 'Đã lưu bài viết.');
      if (!isEdit && currentId && !workflowAction) {
        navigate(`/admin/posts/${currentId}/edit`, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Lưu bài viết thất bại.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title={isEdit ? 'Chỉnh sửa bài viết' : 'Thêm bài viết mới'}>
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

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <input
              required
              type="text"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Tiêu đề bài viết *"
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
              placeholder="Tóm tắt ngắn (Excerpt)"
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm outline-none focus:border-blue-600"
            />

            <RichTextEditor
              value={form.contentHtml}
              onChange={(html) => setForm((p) => ({ ...p, contentHtml: html }))}
              placeholder="Soạn nội dung bài viết như Word: in đậm, IN HOA, căn lề, chèn ảnh..."
            />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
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

        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="text-xs font-bold uppercase text-slate-500">
              Trạng thái: <span className="text-blue-700">{form.status}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => savePost({ autosave: true })}
                className="flex-1 inline-flex items-center justify-center gap-1.5 border border-slate-300 hover:bg-slate-50 py-2 rounded-xl text-xs font-semibold"
              >
                <Save className="w-3.5 h-3.5" />
                Lưu nháp
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => savePost({ workflowAction: 'submit_vp' })}
                className="flex-1 inline-flex items-center justify-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-900 py-2 rounded-xl text-xs font-bold"
              >
                <Send className="w-3.5 h-3.5" />
                Gửi duyệt
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => savePost({ workflowAction: 'publish' })}
                className="w-full inline-flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-600 text-white py-2.5 rounded-xl text-xs font-bold"
              >
                <CheckCircle className="w-4 h-4" />
                Xuất bản
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
            <h3 className="font-bold text-sm text-slate-800">Danh mục (cha &amp; con)</h3>
            <div className="max-h-56 overflow-y-auto space-y-1.5 text-sm">
              {categories.map((c) => (
                <label
                  key={c._id}
                  className="flex items-center gap-2 cursor-pointer"
                  style={{ paddingLeft: `${(c.depth || 0) * 14}px` }}
                >
                  <input
                    type="checkbox"
                    checked={form.categoryIds.includes(c._id)}
                    onChange={() => toggleCategory(c._id)}
                  />
                  <span>{c.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="font-bold text-sm text-slate-800">Ảnh đại diện</h3>
            {form.thumbnailUrl && (
              <img src={form.thumbnailUrl} alt="Thumbnail" className="w-full h-36 object-cover rounded-xl" />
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
        </div>
      </div>
    </AdminLayout>
  );
}