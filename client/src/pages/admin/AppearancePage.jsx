import { useEffect, useState } from 'react';
import {
  Image as ImageIcon,
  Upload,
  Save,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Layers,
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminRequest, uploadMedia } from '../../api/adminClient';

const EMPTY_SETTING = {
  siteName: 'IFERD',
  siteFullName: 'Viện Nghiên cứu và Phát triển Giáo dục',
  tagline: 'Nghiên cứu – Giáo dục – Đổi mới – Kết nối',
  licenseText: 'C-38/2011/ĐK-KH&CN',
  hotline: '1900 xxxx',
  address: '',
  directorName: '',
  lmsUrl: 'https://lms.iferd.edu.vn',
  showTrialBadge: true,
  logo: { url: '', publicId: '' },
  logoDark: { url: '', publicId: '' },
  favicon: { url: '', publicId: '' },
  defaultOgImage: { url: '', publicId: '' },
};

const EMPTY_SLIDE = {
  key: 'home_hero',
  title: '',
  subtitle: '',
  badge: '',
  imageUrl: '',
  ctaLabel: 'Đăng ký ngay',
  ctaUrl: '#contact',
  order: 0,
  isActive: true,
};

export default function AppearancePage() {
  const [tab, setTab] = useState('branding');
  const [setting, setSetting] = useState(EMPTY_SETTING);
  const [slides, setSlides] = useState([]);
  const [slideForm, setSlideForm] = useState(EMPTY_SLIDE);
  const [editingSlideId, setEditingSlideId] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadAll = async () => {
    setError('');
    try {
      const [sRes, slRes] = await Promise.all([
        adminRequest('/admin/site-setting'),
        adminRequest('/admin/slides'),
      ]);
      setSetting({ ...EMPTY_SETTING, ...(sRes?.data || {}) });
      setSlides(slRes?.data || []);
    } catch (err) {
      setError(err.message || 'Không tải được cấu hình giao diện.');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleBrandUpload = async (field, fileList) => {
    setUploadingField(field);
    setError('');
    try {
      const uploaded = await uploadMedia(fileList);
      const first = uploaded[0];
      if (!first?.url) return;
      setSetting((prev) => ({
        ...prev,
        [field]: { url: first.url, publicId: first.publicId || '' },
      }));
      setMessage(`Đã tải ${field} lên Cloudinary. Nhớ bấm Lưu cấu hình.`);
    } catch (err) {
      setError(err.message || 'Lỗi upload ảnh.');
    } finally {
      setUploadingField('');
    }
  };

  const handleSaveSetting = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const res = await adminRequest('/admin/site-setting', {
        method: 'PATCH',
        body: setting,
      });
      setSetting({ ...EMPTY_SETTING, ...(res?.data || {}) });
      setMessage('Đã lưu Logo, Icon web và thông tin hiển thị.');
    } catch (err) {
      setError(err.message || 'Lưu cấu hình thất bại.');
    } finally {
      setSaving(false);
    }
  };

  const handleSlideUpload = async (fileList) => {
    setUploadingField('slide');
    setError('');
    try {
      const uploaded = await uploadMedia(fileList);
      if (uploaded[0]?.url) {
        setSlideForm((prev) => ({ ...prev, imageUrl: uploaded[0].url }));
      }
    } catch (err) {
      setError(err.message || 'Lỗi upload ảnh slide.');
    } finally {
      setUploadingField('');
    }
  };

  const handleSaveSlide = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      if (editingSlideId) {
        await adminRequest(`/admin/slides/${editingSlideId}`, {
          method: 'PATCH',
          body: slideForm,
        });
        setMessage('Đã cập nhật slide.');
      } else {
        await adminRequest('/admin/slides', {
          method: 'POST',
          body: { ...slideForm, order: slides.length },
        });
        setMessage('Đã thêm slide mới.');
      }
      setSlideForm(EMPTY_SLIDE);
      setEditingSlideId('');
      await loadAll();
    } catch (err) {
      setError(err.message || 'Lưu slide thất bại.');
    } finally {
      setSaving(false);
    }
  };

  const moveSlide = async (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= slides.length) return;
    const copy = [...slides];
    const [picked] = copy.splice(index, 1);
    copy.splice(target, 0, picked);
    const items = copy.map((s, idx) => ({ id: s._id, order: idx }));
    setSlides(copy.map((s, idx) => ({ ...s, order: idx })));
    try {
      await adminRequest('/admin/slides/reorder', { method: 'PATCH', body: { items } });
    } catch (err) {
      setError(err.message);
      loadAll();
    }
  };

  const toggleSlideActive = async (slide) => {
    await adminRequest(`/admin/slides/${slide._id}`, {
      method: 'PATCH',
      body: { isActive: !slide.isActive },
    });
    loadAll();
  };

  const deleteSlide = async (id) => {
    await adminRequest(`/admin/slides/${id}`, { method: 'DELETE' });
    loadAll();
  };

  return (
    <AdminLayout title="Giao diện – Logo, Icon Web & Slide">
      <div className="flex gap-2 mb-5">
        <button
          type="button"
          onClick={() => setTab('branding')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold ${
            tab === 'branding' ? 'bg-blue-800 text-white' : 'bg-white text-slate-700 border border-slate-200'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          Logo &amp; Icon (Favicon)
        </button>
        <button
          type="button"
          onClick={() => setTab('slides')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold ${
            tab === 'slides' ? 'bg-blue-800 text-white' : 'bg-white text-slate-700 border border-slate-200'
          }`}
        >
          <Layers className="w-4 h-4" />
          Quản lý Slide ({slides.length})
        </button>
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

      {tab === 'branding' && (
        <form onSubmit={handleSaveSetting} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { field: 'logo', label: 'Logo chính (Header)' },
              { field: 'logoDark', label: 'Logo nền tối' },
              { field: 'favicon', label: 'Icon web (Favicon)' },
              { field: 'defaultOgImage', label: 'Ảnh chia sẻ mặc định' },
            ].map(({ field, label }) => (
              <div key={field} className="border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="text-xs font-bold text-slate-700">{label}</div>
                <div className="h-24 rounded-lg bg-slate-100 flex items-center justify-center overflow-hidden">
                  {setting[field]?.url ? (
                    <img src={setting[field].url} alt={label} className="max-h-full max-w-full object-contain" />
                  ) : (
                    <span className="text-xs text-slate-400">Chưa có ảnh</span>
                  )}
                </div>
                <input
                  type="text"
                  value={setting[field]?.url || ''}
                  onChange={(e) =>
                    setSetting((prev) => ({
                      ...prev,
                      [field]: { ...(prev[field] || {}), url: e.target.value },
                    }))
                  }
                  placeholder="Dán URL ảnh..."
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
                <label className="inline-flex items-center justify-center gap-1.5 w-full py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingField === field ? 'Đang tải...' : 'Tải lên'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleBrandUpload(field, e.target.files)}
                  />
                </label>
              </div>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <input
              type="text"
              value={setting.siteName}
              onChange={(e) => setSetting((p) => ({ ...p, siteName: e.target.value }))}
              placeholder="Tên viết tắt (IFERD)"
              className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
            />
            <input
              type="text"
              value={setting.siteFullName}
              onChange={(e) => setSetting((p) => ({ ...p, siteFullName: e.target.value }))}
              placeholder="Tên đầy đủ"
              className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
            />
            <input
              type="text"
              value={setting.hotline}
              onChange={(e) => setSetting((p) => ({ ...p, hotline: e.target.value }))}
              placeholder="Hotline"
              className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
            />
            <input
              type="text"
              value={setting.licenseText}
              onChange={(e) => setSetting((p) => ({ ...p, licenseText: e.target.value }))}
              placeholder="Số giấy phép"
              className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
            />
            <input
              type="text"
              value={setting.directorName}
              onChange={(e) => setSetting((p) => ({ ...p, directorName: e.target.value }))}
              placeholder="Người đứng đầu"
              className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
            />
            <input
              type="text"
              value={setting.lmsUrl}
              onChange={(e) => setSetting((p) => ({ ...p, lmsUrl: e.target.value }))}
              placeholder="URL LMS"
              className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-blue-800 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Đang lưu...' : 'Lưu cấu hình'}
          </button>
        </form>
      )}

      {tab === 'slides' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveSlide}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 h-fit"
          >
            <h2 className="font-bold text-slate-900">
              {editingSlideId ? 'Sửa slide' : 'Thêm slide mới'}
            </h2>
            <input
              required
              type="text"
              value={slideForm.title}
              onChange={(e) => setSlideForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Tiêu đề slide *"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <input
              type="text"
              value={slideForm.subtitle}
              onChange={(e) => setSlideForm((p) => ({ ...p, subtitle: e.target.value }))}
              placeholder="Mô tả ngắn"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <div className="flex gap-2">
              <input
                required
                type="text"
                value={slideForm.imageUrl}
                onChange={(e) => setSlideForm((p) => ({ ...p, imageUrl: e.target.value }))}
                placeholder="URL ảnh slide *"
                className="flex-1 px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
              />
              <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                {uploadingField === 'slide' ? '...' : 'Ảnh'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleSlideUpload(e.target.files)}
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={slideForm.ctaLabel}
                onChange={(e) => setSlideForm((p) => ({ ...p, ctaLabel: e.target.value }))}
                placeholder="Nhãn nút CTA"
                className="px-3 py-2 border border-slate-300 rounded-xl text-sm"
              />
              <input
                type="text"
                value={slideForm.ctaUrl}
                onChange={(e) => setSlideForm((p) => ({ ...p, ctaUrl: e.target.value }))}
                placeholder="Link CTA"
                className="px-3 py-2 border border-slate-300 rounded-xl text-sm"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={slideForm.isActive}
                onChange={(e) => setSlideForm((p) => ({ ...p, isActive: e.target.checked }))}
              />
              Hiển thị trên trang chủ
            </label>
            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 inline-flex items-center justify-center gap-1.5 bg-blue-800 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl text-sm"
              >
                <Plus className="w-4 h-4" />
                {editingSlideId ? 'Cập nhật' : 'Thêm slide'}
              </button>
              {editingSlideId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingSlideId('');
                    setSlideForm(EMPTY_SLIDE);
                  }}
                  className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                >
                  Hủy
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {slides.map((s, idx) => (
              <div
                key={s._id}
                className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {s.imageUrl && (
                    <img src={s.imageUrl} alt={s.title} className="w-20 h-12 rounded-lg object-cover shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 truncate">{s.title}</div>
                    <div className="text-xs text-slate-500">
                      Thứ tự: {s.order} • {s.isActive ? 'Đang bật' : 'Đang ẩn'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button type="button" onClick={() => moveSlide(idx, -1)} className="p-1.5 rounded-lg hover:bg-slate-100">
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => moveSlide(idx, 1)} className="p-1.5 rounded-lg hover:bg-slate-100">
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSlideId(s._id);
                      setSlideForm({
                        key: s.key || 'home_hero',
                        title: s.title || '',
                        subtitle: s.subtitle || '',
                        badge: s.badge || '',
                        imageUrl: s.imageUrl || '',
                        ctaLabel: s.ctaLabel || 'Đăng ký ngay',
                        ctaUrl: s.ctaUrl || '#contact',
                        order: s.order ?? idx,
                        isActive: Boolean(s.isActive),
                      });
                    }}
                    className="px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 rounded-lg"
                  >
                    Sửa
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSlideActive(s)}
                    className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg"
                  >
                    {s.isActive ? 'Ẩn' : 'Bật'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSlide(s._id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}