import { useEffect, useState } from 'react';
import { Layers, Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminRequest } from '../../api/adminClient';
import { notifyPostTypesChanged } from '../../hooks/usePostTypes';

const SUPPORT_LABELS = [
  ['editor', 'Trình soạn thảo'],
  ['excerpt', 'Tóm tắt'],
  ['thumbnail', 'Ảnh đại diện'],
  ['categories', 'Danh mục'],
  ['seo', 'SEO'],
  ['workflow', 'Duyệt đa cấp'],
];

const EMPTY_FORM = {
  label: '',
  singularLabel: '',
  slug: '',
  description: '',
  order: 10,
  isActive: true,
  supports: {
    title: true,
    editor: true,
    excerpt: true,
    thumbnail: true,
    categories: true,
    seo: true,
    workflow: true,
  },
};

export default function PostTypesPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadPostTypes = async () => {
    try {
      const res = await adminRequest('/admin/post-types');
      setItems(res?.data || []);
    } catch (err) {
      setError(err.message || 'Không tải được danh sách Post Type.');
    }
  };

  useEffect(() => {
    loadPostTypes();
  }, []);

  const resetForm = () => {
    setEditingId('');
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      if (editingId) {
        await adminRequest(`/admin/post-types/${editingId}`, { method: 'PATCH', body: form });
        setMessage('Đã cập nhật Custom Post Type.');
      } else {
        await adminRequest('/admin/post-types', { method: 'POST', body: form });
        setMessage('Đã tạo Custom Post Type mới.');
      }
      resetForm();
      await loadPostTypes();
      notifyPostTypesChanged();
    } catch (err) {
      setError(err.message || 'Lưu Custom Post Type thất bại.');
    }
  };

  const toggleActive = async (item) => {
    setError('');
    try {
      await adminRequest(`/admin/post-types/${item._id}`, {
        method: 'PATCH',
        body: { isActive: !item.isActive },
      });
      await loadPostTypes();
      notifyPostTypesChanged();
    } catch (err) {
      setError(err.message || 'Không thể đổi trạng thái Post Type.');
    }
  };

  const handleDelete = async (id) => {
    setError('');
    setMessage('');
    try {
      await adminRequest(`/admin/post-types/${id}`, { method: 'DELETE' });
      setMessage('Đã xóa Custom Post Type.');
      await loadPostTypes();
      notifyPostTypesChanged();
    } catch (err) {
      setError(err.message || 'Không thể xóa Post Type.');
    }
  };

  return (
    <AdminLayout title="Custom Post Types (kiểu WordPress)">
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
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm"
        >
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-700" />
            {editingId ? 'Sửa Post Type' : 'Tạo Post Type mới'}
          </h2>

          <input
            required
            type="text"
            value={form.label}
            onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))}
            placeholder="Tên số nhiều (VD: Đề tài khoa học) *"
            className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
          />
          <input
            type="text"
            value={form.singularLabel}
            onChange={(e) => setForm((p) => ({ ...p, singularLabel: e.target.value }))}
            placeholder="Tên số ít (VD: Đề tài)"
            className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
          />
          <input
            disabled={Boolean(editingId)}
            type="text"
            value={form.slug}
            onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
            placeholder="Slug (VD: research_project)"
            className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm disabled:bg-slate-100"
          />
          <input
            type="number"
            value={form.order}
            onChange={(e) => setForm((p) => ({ ...p, order: Number(e.target.value) || 0 }))}
            placeholder="Thứ tự"
            className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
          />

          <div className="pt-1 space-y-1.5">
            <div className="text-xs font-bold text-slate-600">Tính năng hỗ trợ (Supports)</div>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              {SUPPORT_LABELS.map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.supports?.[key])}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        supports: { ...p.supports, [key]: e.target.checked },
                      }))
                    }
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-1.5 bg-blue-800 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl text-sm"
            >
              <Plus className="w-4 h-4" />
              {editingId ? 'Cập nhật' : 'Tạo Post Type'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
              >
                Hủy
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
              <tr>
                <th className="px-5 py-3">Tên hiển thị</th>
                <th className="px-5 py-3">Slug</th>
                <th className="px-5 py-3">Trạng thái</th>
                <th className="px-5 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item._id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-medium text-slate-900">{item.label}</td>
                  <td className="px-5 py-3 font-mono text-xs text-slate-500">{item.slug}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${
                        item.isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {item.isActive ? 'Đang bật' : 'Tắt'}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right space-x-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item._id);
                        setForm({
                          label: item.label || '',
                          singularLabel: item.singularLabel || '',
                          slug: item.slug || '',
                          description: item.description || '',
                          order: item.order ?? 0,
                          isActive: Boolean(item.isActive),
                          supports: { ...EMPTY_FORM.supports, ...(item.supports || {}) },
                        });
                      }}
                      className="px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-50 rounded-lg"
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleActive(item)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700"
                      title="Bật/Tắt"
                    >
                      {item.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item._id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                      title="Xóa"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-slate-500 text-sm">
                    Chưa có Post Type nào. Hãy tạo mới ở cột bên trái.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
