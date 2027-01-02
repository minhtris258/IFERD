import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Save,
  Send,
  Upload,
  CheckCircle,
  Eye,
  ExternalLink,
  CalendarClock,
  RotateCcw,
  Link2,
  FolderTree,
  Image as ImageIcon,
  Search,
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminRequest, uploadMedia } from '../../api/adminClient';
import RichTextEditor from '../../components/admin/RichTextEditor';
import { notify } from '../../utils/notify';

const DEFAULT_SUPPORTS = {
  title: true,
  editor: true,
  excerpt: true,
  thumbnail: true,
  categories: true,
  seo: true,
  workflow: true,
};

const STATUS_META = {
  draft: { label: 'Bản nháp', cls: 'bg-slate-100 text-slate-700' },
  pending_vp: { label: 'Chờ VP duyệt', cls: 'bg-amber-100 text-amber-800' },
  pending_director: { label: 'Chờ Viện trưởng', cls: 'bg-blue-100 text-blue-800' },
  scheduled: { label: 'Đã hẹn lịch', cls: 'bg-indigo-100 text-indigo-800' },
  published: { label: 'Đã xuất bản', cls: 'bg-emerald-100 text-emerald-800' },
  archived: { label: 'Lưu trữ', cls: 'bg-zinc-200 text-zinc-700' },
  rejected: { label: 'Từ chối', cls: 'bg-red-100 text-red-700' },
};

function toDatetimeLocalValue(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function nowDatetimeLocalValue() {
  return toDatetimeLocalValue(new Date().toISOString());
}

function slugifyTitle(text = '') {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function PostEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [previewing, setPreviewing] = useState(false);
  const [categories, setCategories] = useState([]);
  const [postTypes, setPostTypes] = useState([]);
  const [form, setForm] = useState({
    title: '',
    slug: '',
    postType: '',
    departmentCode: 'DEPT_EDU_RESEARCH',
    blockCode: 'SCIENCE',
    categoryIds: [],
    excerpt: '',
    contentHtml: '',
    thumbnailUrl: '',
    status: 'draft',
    publishedAt: '',
    seo: { metaTitle: '', metaDescription: '' },
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const isPublished = form.status === 'published';
  const canPublish = ['draft', 'pending_vp', 'pending_director', 'scheduled'].includes(form.status);
  const canSubmit = ['draft', 'rejected'].includes(form.status);

  const isFutureSchedule = useMemo(() => {
    if (!form.publishedAt) return false;
    const ts = new Date(form.publishedAt).getTime();
    return Number.isFinite(ts) && ts > Date.now() + 60_000;
  }, [form.publishedAt]);

  useEffect(() => {
    let active = true;

    adminRequest('/admin/categories')
      .then((res) => {
        if (active) setCategories(res?.data || []);
      })
      .catch(() => {});

    adminRequest('/admin/post-types')
      .then((res) => {
        if (!active) return;
        const activeTypes = (res?.data || []).filter((t) => t.isActive !== false);
        setPostTypes(activeTypes);
        if (!isEdit && activeTypes.length > 0) {
          setForm((prev) => (prev.postType ? prev : { ...prev, postType: activeTypes[0].slug }));
        }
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
            publishedAt: toDatetimeLocalValue(p.publishedAt),
            seo: {
              metaTitle: p.seo?.metaTitle || '',
              metaDescription: p.seo?.metaDescription || '',
            },
          });
        })
        .catch((err) => {
          if (active) notify.error(err?.message || 'Không tải được bài viết.');
        });
    }

    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const currentType = useMemo(
    () => postTypes.find((t) => t.slug === form.postType),
    [postTypes, form.postType]
  );

  const supports = useMemo(
    () => ({ ...DEFAULT_SUPPORTS, ...(currentType?.supports || {}) }),
    [currentType]
  );

  const statusMeta = STATUS_META[form.status] || {
    label: form.status,
    cls: 'bg-slate-100 text-slate-700',
  };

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
    try {
      const uploaded = await uploadMedia(files);
      if (uploaded[0]?.url) {
        setForm((prev) => ({ ...prev, thumbnailUrl: uploaded[0].url }));
        notify.success('Đã tải ảnh đại diện.');
      }
    } catch (err) {
      notify.error(err?.message || 'Tải ảnh thất bại.');
    } finally {
      setUploading(false);
    }
  };

  const handlePreview = async () => {
    if (!id) {
      notify.warn('Vui lòng lưu bản nháp trước khi xem trước.');
      return;
    }
    setPreviewing(true);
    try {
      const res = await adminRequest(`/admin/posts/${id}/preview-token`, { method: 'POST' });
      const url = res?.data?.url;
      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        notify.error('Không nhận được đường dẫn xem trước.');
      }
    } catch (err) {
      notify.error(err?.message || 'Không tạo được link xem trước.');
    } finally {
      setPreviewing(false);
    }
  };

  const savePost = async ({ autosave = false, workflowAction = '' } = {}) => {
    if (!form.title.trim()) {
      notify.warn('Vui lòng nhập tiêu đề bài viết.');
      return;
    }

    setSaving(true);
    let createdId = '';
    try {
      let currentId = id;
      const publishedAtIso = form.publishedAt
        ? new Date(form.publishedAt).toISOString()
        : undefined;

      const payload = {
        ...form,
        title: form.title.trim(),
        slug: form.slug.trim() || undefined,
        publishedAt: publishedAtIso,
      };

      if (currentId) {
        const q = autosave ? '?autosave=true' : '';
        await adminRequest(`/admin/posts/${currentId}${q}`, { method: 'PATCH', body: payload });
      } else {
        const created = await adminRequest('/admin/posts', { method: 'POST', body: payload });
        currentId = created?.data?._id;
        createdId = currentId;
      }

      if (workflowAction && currentId) {
        const wf = await adminRequest(`/admin/posts/${currentId}/workflow`, {
          method: 'POST',
          body: { action: workflowAction, publishedAt: publishedAtIso },
        });
        setForm((prev) => ({
          ...prev,
          status: wf?.data?.status || prev.status,
          publishedAt: wf?.data?.publishedAt
            ? toDatetimeLocalValue(wf.data.publishedAt)
            : prev.publishedAt,
        }));
      }

      if (autosave) {
        notify.success('Đã tự động lưu bản nháp.');
      } else if (workflowAction === 'schedule') {
        notify.success('Đã lưu lịch xuất bản bài viết.');
      } else {
        notify.success('Đã lưu bài viết.');
      }
    } catch (err) {
      notify.error(err?.message || 'Lưu bài viết thất bại.');
    } finally {
      setSaving(false);
      if (createdId) {
        navigate(`/admin/posts/${createdId}/edit`, { replace: true });
      }
    }
  };

  const publishAction = isPublished ? '' : isFutureSchedule ? 'schedule' : 'publish';

  return (
    <AdminLayout
      title={
        isEdit
          ? `Chỉnh sửa ${currentType?.singularLabel || 'bài viết'}`
          : `Thêm ${currentType?.singularLabel || 'bài viết'} mới`
      }
    >
      {/* Thanh công cụ kiểu WordPress */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5 text-sm">
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusMeta.cls}`}>
            {statusMeta.label}
          </span>
          <span className="text-xs text-slate-500">
            {form.publishedAt
              ? `Thời gian: ${new Date(form.publishedAt).toLocaleString('vi-VN')}`
              : 'Chưa đặt ngày xuất bản'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {id && (
            <button
              type="button"
              disabled={previewing}
              onClick={handlePreview}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              {previewing ? 'Đang mở...' : 'Xem trước'}
            </button>
          )}
          {form.slug && form.status === 'published' && (
            <a
              href={`/posts/${form.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Xem bài
            </a>
          )}
          {!isPublished && (
            <button
              type="button"
              disabled={saving}
              onClick={() => savePost({ autosave: true })}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Lưu nháp
            </button>
          )}
          {(canPublish || isPublished) && (
            <button
              type="button"
              disabled={saving}
              onClick={() => savePost(publishAction ? { workflowAction: publishAction } : {})}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f3b68] hover:bg-[#0c3056] px-4 py-2 text-xs font-bold text-white shadow-sm disabled:opacity-60 cursor-pointer"
            >
              {isFutureSchedule && !isPublished ? (
                <>
                  <CalendarClock className="w-4 h-4" />
                  Hẹn lịch
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  {isPublished ? 'Cập nhật' : 'Xuất bản'}
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Cột chính: Soạn thảo */}
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-sm">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Tiêu đề *
              </label>
              <input
                required
                type="text"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Nhập tiêu đề bài viết..."
                className="w-full px-4 py-3 border border-slate-300 rounded-xl text-lg font-bold text-slate-900 outline-none focus:border-[#0f3b68]"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <div className="flex-1 flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
                <Link2 className="w-3.5 h-3.5 mr-1.5 shrink-0 text-slate-400" />
                <span className="shrink-0 mr-1">/posts/</span>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                  placeholder="duong-dan-bai-viet"
                  className="w-full bg-transparent font-mono text-slate-700 outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({ ...p, slug: slugifyTitle(p.title) }))
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shrink-0 cursor-pointer"
              >
                Tạo slug
              </button>
            </div>

            {supports.excerpt && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Tóm tắt ngắn (Excerpt)
                </label>
                <textarea
                  rows={2}
                  value={form.excerpt}
                  onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
                  placeholder="Mô tả ngắn hiển thị ở danh sách bài viết..."
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm outline-none focus:border-[#0f3b68]"
                />
              </div>
            )}

            {supports.editor && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Nội dung
                </label>
                <RichTextEditor
                  value={form.contentHtml}
                  onChange={(html) => setForm((p) => ({ ...p, contentHtml: html }))}
                  placeholder="Soạn nội dung bài viết: dùng H2, H3 để tự tạo mục lục bên trang đọc..."
                />
              </div>
            )}
          </div>

          {supports.seo && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3 shadow-sm">
              <h3 className="inline-flex items-center gap-2 font-bold text-sm text-slate-800">
                <Search className="w-4 h-4 text-[#0f3b68]" />
                Tối ưu SEO
              </h3>
              <input
                type="text"
                value={form.seo.metaTitle}
                onChange={(e) =>
                  setForm((p) => ({ ...p, seo: { ...p.seo, metaTitle: e.target.value } }))
                }
                placeholder="Meta Title"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:border-[#0f3b68]"
              />
              <textarea
                rows={2}
                value={form.seo.metaDescription}
                onChange={(e) =>
                  setForm((p) => ({ ...p, seo: { ...p.seo, metaDescription: e.target.value } }))
                }
                placeholder="Meta Description"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm outline-none focus:border-[#0f3b68]"
              />
            </div>
          )}
        </div>

        {/* Sidebar kiểu WordPress */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900">Đăng &amp; Thời gian</h3>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusMeta.cls}`}>
                {statusMeta.label}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="post-published-at"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700"
                >
                  <CalendarClock className="w-3.5 h-3.5 text-[#0f3b68]" />
                  Ngày &amp; giờ xuất bản
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({ ...p, publishedAt: nowDatetimeLocalValue() }))
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0f3b68] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Bây giờ
                </button>
              </div>
              <input
                id="post-published-at"
                type="datetime-local"
                value={form.publishedAt}
                onChange={(e) => setForm((p) => ({ ...p, publishedAt: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-[#0f3b68]"
              />
              {isFutureSchedule && !isPublished && (
                <p className="text-[11px] text-indigo-700">
                  Thời gian ở tương lai: bấm <strong>Hẹn lịch</strong> để lưu lịch xuất bản.
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {supports.workflow && canSubmit && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => savePost({ workflowAction: 'submit_vp' })}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-900 py-2 rounded-xl text-xs font-bold cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Gửi duyệt
                </button>
              )}
              {(canPublish || isPublished) && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => savePost(publishAction ? { workflowAction: publishAction } : {})}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-600 text-white py-2 rounded-xl text-xs font-bold cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4" />
                  {isPublished ? 'Cập nhật' : isFutureSchedule ? 'Hẹn lịch' : 'Xuất bản'}
                </button>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
            <h3 className="font-bold text-sm text-slate-900">Loại nội dung (Post Type)</h3>
            <select
              value={form.postType}
              onChange={(e) => {
                const slug = e.target.value;
                const picked = postTypes.find((t) => t.slug === slug);
                setForm((p) => ({
                  ...p,
                  postType: slug,
                  departmentCode: picked?.defaultDepartmentCode || p.departmentCode,
                  blockCode: picked?.defaultBlockCode || p.blockCode,
                }));
              }}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white outline-none focus:border-[#0f3b68]"
            >
              <option value="">-- Chọn Post Type --</option>
              {postTypes.map((t) => (
                <option key={t._id || t.slug} value={t.slug}>
                  {t.label} ({t.slug})
                </option>
              ))}
            </select>
          </div>

          {supports.categories && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5 shadow-sm">
              <h3 className="inline-flex items-center gap-1.5 font-bold text-sm text-slate-900">
                <FolderTree className="w-4 h-4 text-[#0f3b68]" />
                Danh mục (cha &amp; con)
              </h3>
              <div className="max-h-56 overflow-y-auto space-y-1.5 text-sm pr-1">
                {categories.map((c) => (
                  <label
                    key={c._id}
                    className="flex items-center gap-2 cursor-pointer rounded-lg py-0.5 hover:bg-slate-50"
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
          )}

          {supports.thumbnail && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
              <h3 className="inline-flex items-center gap-1.5 font-bold text-sm text-slate-900">
                <ImageIcon className="w-4 h-4 text-[#0f3b68]" />
                Ảnh đại diện
              </h3>
              {form.thumbnailUrl && (
                <img
                  src={form.thumbnailUrl}
                  alt="Thumbnail"
                  className="w-full h-36 object-cover rounded-xl border border-slate-200"
                />
              )}
              <label className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 cursor-pointer transition">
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
          )}
        </div>
      </div>
    </AdminLayout>
  );
}