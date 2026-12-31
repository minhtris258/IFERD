import { useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminRequest, uploadMedia } from '../../api/adminClient';
import { notify } from '../../utils/notify';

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
  footerMenu: [],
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

const EMPTY_FOOTER_ITEM = {
  label: '',
  url: '',
  type: 'custom',
  target: '_self',
  isActive: true,
};

function makeFooterId() {
  return `f-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export default function AppearancePage() {
  const [tab, setTab] = useState('branding');
  const [setting, setSetting] = useState(EMPTY_SETTING);
  const [footerMenu, setFooterMenu] = useState([]);
  const [footerForm, setFooterForm] = useState(EMPTY_FOOTER_ITEM);
  const [editingFooterId, setEditingFooterId] = useState('');

  const [slides, setSlides] = useState([]);
  const [slideForm, setSlideForm] = useState(EMPTY_SLIDE);
  const [editingSlideId, setEditingSlideId] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState('');

  const loadAll = async (skipCache = false) => {
    try {
      const [sRes, slRes] = await Promise.all([
        adminRequest('/admin/site-setting', { skipCache }),
        adminRequest('/admin/slides', { skipCache }),
      ]);
      const data = sRes?.data || {};
      setSetting({ ...EMPTY_SETTING, ...data });
      const rawFooter = Array.isArray(data.footerMenu) ? data.footerMenu : [];
      setFooterMenu(
        rawFooter.map((item, idx) => ({
          id: item.id || makeFooterId(),
          label: item.label || '',
          url: item.url || '',
          type: item.type || 'custom',
          target: item.target || '_self',
          refId: item.refId || '',
          parentId: item.parentId || null,
          order: item.order ?? idx,
          isActive: item.isActive !== false,
        }))
      );
      setSlides(slRes?.data || []);
    } catch (err) {
      notify.error(err?.message || 'Không tải được cấu hình giao diện.');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleBrandUpload = async (field, fileList) => {
    setUploadingField(field);
    try {
      const uploaded = await uploadMedia(fileList);
      const first = uploaded[0];
      if (!first?.url) return;
      setSetting((prev) => ({
        ...prev,
        [field]: { url: first.url, publicId: first.publicId || '' },
      }));
      notify.success(`Đã tải ${field} lên ImageKit. Nhớ bấm Lưu cấu hình.`);
    } catch (err) {
      notify.error(err?.message || 'Lỗi upload ảnh.');
    } finally {
      setUploadingField('');
    }
  };

  const handleSaveSetting = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminRequest('/admin/site-setting', {
        method: 'PATCH',
        body: { ...setting, footerMenu: undefined },
      });
      setSetting({ ...EMPTY_SETTING, ...(res?.data || {}) });
      notify.success('Đã lưu Logo, Icon web và thông tin hiển thị.');
    } catch (err) {
      notify.error(err?.message || 'Lưu cấu hình thất bại.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveFooterItem = (e) => {
    e.preventDefault();
    const label = footerForm.label.trim();
    const url = footerForm.url.trim();
    if (!label || !url) return;

    if (editingFooterId) {
      persistFooter((prev) =>
        prev.map((item) =>
          item.id === editingFooterId
            ? {
                ...item,
                label,
                url,
                type: footerForm.type || 'custom',
                target: footerForm.target || '_self',
                isActive: Boolean(footerForm.isActive),
              }
            : item
        )
      );
      setEditingFooterId('');
      notify.success('Đã cập nhật mục footer.');
    } else {
      persistFooter((prev) => [
        ...prev,
        {
          id: makeFooterId(),
          label,
          url,
          type: footerForm.type || 'custom',
          target: footerForm.target || '_self',
          refId: '',
          parentId: null,
          order: prev.length,
          isActive: Boolean(footerForm.isActive),
        },
      ]);
      notify.success('Đã thêm mục footer.');
    }
    setFooterForm(EMPTY_FOOTER_ITEM);
  };

  const moveFooterItem = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= footerMenu.length) return;
    const copy = [...footerMenu];
    const [picked] = copy.splice(index, 1);
    copy.splice(target, 0, picked);
    persistFooter(copy.map((item, idx) => ({ ...item, order: idx })));
  };

  const toggleFooterActive = (id) => {
    persistFooter((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isActive: item.isActive === false } : item))
    );
  };

  const deleteFooterItem = (id) => {
    persistFooter((prev) =>
      prev.filter((item) => item.id !== id).map((item, idx) => ({ ...item, order: idx }))
    );
    if (editingFooterId === id) {
      setEditingFooterId('');
      setFooterForm(EMPTY_FOOTER_ITEM);
    }
  };

  const persistFooter = async (change) => {
    const list = typeof change === 'function' ? change(footerMenu) : change;
    setFooterMenu(list);
    setSaving(true);
    try {
      const normalized = list.map((item, idx) => ({
        id: item.id || makeFooterId(),
        label: item.label.trim(),
        url: item.url.trim(),
        type: item.type || 'custom',
        target: item.target || '_self',
        refId: item.refId || '',
        parentId: item.parentId || null,
        order: idx,
        isActive: item.isActive !== false,
      }));
      const res = await adminRequest('/admin/site-setting', {
        method: 'PATCH',
        body: { footerMenu: normalized },
      });
      const saved = Array.isArray(res?.data?.footerMenu) ? res.data.footerMenu : normalized;
      setSetting((prev) => ({ ...prev, footerMenu: saved }));
      setFooterMenu(saved);
      notify.success('Đã lưu Footer.');
    } catch (err) {
      notify.error(err?.message || 'Lưu Footer thất bại.');
      loadAll(true);
    } finally {
      setSaving(false);
    }
  };

  const handleSlideUpload = async (fileList) => {
    setUploadingField('slide');
    try {
      const uploaded = await uploadMedia(fileList);
      if (uploaded[0]?.url) {
        setSlideForm((prev) => ({ ...prev, imageUrl: uploaded[0].url }));
        notify.success('Đã tải ảnh slide.');
      }
    } catch (err) {
      notify.error(err?.message || 'Lỗi upload ảnh slide.');
    } finally {
      setUploadingField('');
    }
  };

  const handleSaveSlide = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingSlideId) {
        await adminRequest(`/admin/slides/${editingSlideId}`, {
          method: 'PATCH',
          body: slideForm,
        });
        notify.success('Đã cập nhật slide.');
      } else {
        await adminRequest('/admin/slides', {
          method: 'POST',
          body: { ...slideForm, order: slides.length },
        });
        notify.success('Đã thêm slide mới.');
      }
      setSlideForm(EMPTY_SLIDE);
      setEditingSlideId('');
      await loadAll(true);
    } catch (err) {
      notify.error(err?.message || 'Lưu slide thất bại.');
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
      notify.success('Đã cập nhật thứ tự slide.');
    } catch (err) {
      notify.error(err?.message || 'Thao tác thất bại.');
      loadAll(true);
    }
  };

  const toggleSlideActive = async (slide) => {
    try {
      await adminRequest(`/admin/slides/${slide._id}`, {
        method: 'PATCH',
        body: { isActive: !slide.isActive },
      });
      notify.success(slide.isActive ? 'Đã ẩn slide.' : 'Đã hiện slide.');
      await loadAll(true);
    } catch (err) {
      notify.error(err?.message || 'Thao tác thất bại.');
    }
  };

  const deleteSlide = async (id) => {
    if (!window.confirm('Xóa slide này?')) return;
    try {
      await adminRequest(`/admin/slides/${id}`, { method: 'DELETE' });
      notify.success('Đã xóa slide.');
      await loadAll(true);
    } catch (err) {
      notify.error(err?.message || 'Thao tác thất bại.');
    }
  };

  const input = 'w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white';
  const card = 'bg-white rounded-2xl border border-slate-200 p-5 space-y-3';
  const primary = 'px-4 py-2 rounded-xl bg-blue-800 text-white text-sm font-semibold disabled:opacity-60';
  const small = 'px-2 py-1 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-30';

  const field = (form, setForm, key, label, props = {}) => (
    <label key={key} className="block text-xs font-semibold text-slate-600 space-y-1">
      <span>{label}</span>
      <input
        className={input}
        value={form[key] || ''}
        onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
        {...props}
      />
    </label>
  );
  const uploadButton = (busy, onFiles) => (
    <label className="inline-block px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold cursor-pointer">
      {busy ? 'Đang tải...' : 'Tải ảnh lên'}
      <input type="file" accept="image/*" className="hidden" onChange={(e) => onFiles(e.target.files)} />
    </label>
  );
  const checkbox = (form, setForm) => (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={form.isActive}
        onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
      />
      Hiển thị
    </label>
  );
  const formButtons = (editing, cancel) => (
    <div className="flex gap-2">
      <button type="submit" disabled={saving} className={primary}>
        {editing ? 'Cập nhật' : 'Thêm mới'}
      </button>
      {editing && (
        <button type="button" onClick={cancel} className={small}>Hủy</button>
      )}
    </div>
  );
  const row = ({ id, index, count, image, title, sub, active, move, toggle, edit, remove }) => (
    <div key={id} className={`flex flex-wrap items-center gap-3 p-3 border-b border-slate-100 ${active ? '' : 'opacity-50'}`}>
      <span className="w-5 text-xs text-slate-400">{index + 1}</span>
      {image && <img src={image} alt="" className="w-24 h-14 object-cover rounded-lg" />}
      <div className="flex-1 min-w-[140px]">
        <div className="font-semibold text-sm text-slate-900">{title}</div>
        <div className="text-xs text-slate-500 break-all">{sub}</div>
      </div>
      <button type="button" className={small} disabled={index === 0} onClick={() => move(index, -1)}>↑</button>
      <button type="button" className={small} disabled={index === count - 1} onClick={() => move(index, 1)}>↓</button>
      <button type="button" className={small} onClick={toggle}>{active ? 'Ẩn' : 'Hiện'}</button>
      <button type="button" className={small} onClick={edit}>Sửa</button>
      <button type="button" className={`${small} text-red-600`} onClick={remove}>Xóa</button>
    </div>
  );

  return (
    <AdminLayout title="Giao diện website">
      <div className="flex flex-wrap gap-2 mb-4">
        {[
          ['branding', 'Thương hiệu & liên hệ'],
          ['slides', `Slide trang chủ (${slides.length})`],
          ['footer', `Liên kết chân trang (${footerMenu.length})`],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={tab === key ? primary : 'px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-slate-200'}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'branding' && (
        <form onSubmit={handleSaveSetting} className="space-y-4">
          <div className={card}>
            <h2 className="font-bold">Hình ảnh</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                ['logo', 'Logo chính'],
                ['logoDark', 'Logo nền tối'],
                ['favicon', 'Icon web (favicon)'],
                ['defaultOgImage', 'Ảnh khi chia sẻ link'],
              ].map(([key, label]) => (
                <div key={key} className="border border-slate-200 rounded-xl p-3 space-y-2 text-center">
                  <div className="text-xs font-semibold">{label}</div>
                  <div className={`h-20 rounded-lg flex items-center justify-center ${key === 'logoDark' ? 'bg-slate-800' : 'bg-slate-100'}`}>
                    {setting[key]?.url ? (
                      <img src={setting[key].url} alt={label} className="max-h-16 max-w-full" />
                    ) : (
                      <span className="text-xs text-slate-400">Chưa có ảnh</span>
                    )}
                  </div>
                  {uploadButton(uploadingField === key, (files) => handleBrandUpload(key, files))}
                </div>
              ))}
            </div>
          </div>
          <div className={card}>
            <h2 className="font-bold">Thông tin đơn vị</h2>
            <div className="grid md:grid-cols-2 gap-3">
              {[
                ['siteName', 'Tên viết tắt'],
                ['siteFullName', 'Tên đầy đủ'],
                ['tagline', 'Khẩu hiệu'],
                ['directorName', 'Người đứng đầu'],
                ['licenseText', 'Số giấy phép'],
                ['address', 'Địa chỉ'],
                ['hotline', 'Hotline'],
                ['email', 'Email'],
                ['zaloUrl', 'Link Zalo'],
                ['lmsUrl', 'Link LMS'],
              ].map(([key, label]) => field(setting, setSetting, key, label))}
            </div>
          </div>
          <button type="submit" disabled={saving || Boolean(uploadingField)} className={primary}>
            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </form>
      )}

      {tab === 'slides' && (
        <div className="grid lg:grid-cols-[340px_minmax(0,1fr)] gap-4 items-start">
          <form onSubmit={handleSaveSlide} className={card}>
            <h2 className="font-bold">{editingSlideId ? 'Sửa slide' : 'Thêm slide'}</h2>
            {slideForm.imageUrl && <img src={slideForm.imageUrl} alt="" className="w-full aspect-video object-cover rounded-xl" />}
            {uploadButton(uploadingField === 'slide', handleSlideUpload)}
            {field(slideForm, setSlideForm, 'imageUrl', 'URL ảnh *', { required: true })}
            {field(slideForm, setSlideForm, 'title', 'Tiêu đề *', { required: true })}
            {field(slideForm, setSlideForm, 'subtitle', 'Mô tả ngắn')}
            {field(slideForm, setSlideForm, 'badge', 'Nhãn nhỏ')}
            {field(slideForm, setSlideForm, 'ctaLabel', 'Chữ trên nút')}
            {field(slideForm, setSlideForm, 'ctaUrl', 'Link của nút')}
            {checkbox(slideForm, setSlideForm)}
            {formButtons(editingSlideId, () => { setEditingSlideId(''); setSlideForm(EMPTY_SLIDE); })}
          </form>
          <div className={card}>
            {slides.length === 0 && <div className="text-sm text-slate-500">Chưa có slide.</div>}
            {slides.map((s, index) =>
              row({
                id: s._id, index, count: slides.length, image: s.imageUrl, title: s.title, sub: s.subtitle,
                active: s.isActive, move: moveSlide,
                toggle: () => toggleSlideActive(s),
                edit: () => {
                  setEditingSlideId(s._id);
                  setSlideForm(Object.fromEntries(Object.keys(EMPTY_SLIDE).map((k) => [k, s[k] ?? EMPTY_SLIDE[k]])));
                },
                remove: () => deleteSlide(s._id),
              })
            )}
          </div>
        </div>
      )}

      {tab === 'footer' && (
        <div className="grid lg:grid-cols-[340px_minmax(0,1fr)] gap-4 items-start">
          <form onSubmit={handleSaveFooterItem} className={card}>
            <h2 className="font-bold">{editingFooterId ? 'Sửa liên kết' : 'Thêm liên kết'}</h2>
            {field(footerForm, setFooterForm, 'label', 'Tên hiển thị *', { required: true })}
            {field(footerForm, setFooterForm, 'url', 'Đường dẫn *', { required: true, placeholder: '/gioi-thieu hoặc https://...' })}
            <select
              className={input}
              value={footerForm.target}
              onChange={(e) => setFooterForm((p) => ({ ...p, target: e.target.value }))}
            >
              <option value="_self">Mở cùng tab</option>
              <option value="_blank">Mở tab mới</option>
            </select>
            {checkbox(footerForm, setFooterForm)}
            {formButtons(editingFooterId, () => { setEditingFooterId(''); setFooterForm(EMPTY_FOOTER_ITEM); })}
          </form>
          <div className={card}>
            <div className="text-xs text-slate-500">Mọi thay đổi được lưu ngay.</div>
            {footerMenu.length === 0 && <div className="text-sm text-slate-500">Chưa có liên kết.</div>}
            {footerMenu.map((item, index) =>
              row({
                id: item.id, index, count: footerMenu.length, title: item.label, sub: item.url,
                active: item.isActive !== false, move: moveFooterItem,
                toggle: () => toggleFooterActive(item.id),
                edit: () => {
                  setEditingFooterId(item.id);
                  setFooterForm({ ...item, isActive: item.isActive !== false });
                },
                remove: () => window.confirm(`Xóa liên kết "${item.label}"?`) && deleteFooterItem(item.id),
              })
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}