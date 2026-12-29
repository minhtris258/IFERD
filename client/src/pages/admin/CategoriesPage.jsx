import { useEffect, useState } from 'react';
import { FolderTree, Plus, Trash2 } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminRequest } from '../../api/adminClient';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [parentId, setParentId] = useState('');
  const [description, setDescription] = useState('');
  const [order, setOrder] = useState(0);
  const [editingId, setEditingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadCategories = async () => {
    try {
      const res = await adminRequest('/admin/categories');
      setCategories(res?.data || []);
    } catch (err) {
      setError(err.message || 'Không tải được danh mục.');
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const resetForm = () => {
    setEditingId('');
    setName('');
    setParentId('');
    setDescription('');
    setOrder(0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const payload = {
        name: name.trim(),
        parentId: parentId || null,
        description,
        order: Number(order) || 0,
      };
      if (editingId) {
        await adminRequest(`/admin/categories/${editingId}`, { method: 'PATCH', body: payload });
        setMessage('Đã cập nhật danh mục.');
      } else {
        await adminRequest('/admin/categories', { method: 'POST', body: payload });
        setMessage('Đã tạo danh mục.');
      }
      resetForm();
      await loadCategories();
    } catch (err) {
      setError(err.message || 'Lưu danh mục thất bại.');
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await adminRequest(`/admin/categories/${id}`, { method: 'DELETE' });
      await loadCategories();
    } catch (err) {
      setError(err.message || 'Không thể xóa danh mục.');
    }
  };

  return (
    <AdminLayout title="Danh mục phân cấp (giống WordPress)">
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
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 h-fit"
        >
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <FolderTree className="w-4 h-4 text-blue-700" />
            {editingId ? 'Sửa danh mục' : 'Thêm danh mục mới'}
          </h2>
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tên danh mục *"
            className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
          />
          <select
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm bg-white"
          >
            <option value="">— Danh mục gốc (không có cha) —</option>
            {categories
              .filter((c) => c._id !== editingId)
              .map((c) => (
                <option key={c._id} value={c._id}>
                  {'— '.repeat(c.depth || 0)}
                  {c.name}
                </option>
              ))}
          </select>
          <input
            type="number"
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            placeholder="Thứ tự hiển thị"
            className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
          />
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả"
            className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-1.5 bg-blue-800 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl text-sm"
            >
              <Plus className="w-4 h-4" />
              {editingId ? 'Cập nhật' : 'Thêm danh mục'}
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

        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
              <tr>
                <th className="px-5 py-3">Tên danh mục</th>
                <th className="px-5 py-3">Slug / Path</th>
                <th className="px-5 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-medium text-slate-900">
                    <span className="text-slate-400 mr-1">{'— '.repeat(c.depth || 0)}</span>
                    {c.name}
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-500">{c.path || c.slug}</td>
                  <td className="px-5 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(c._id);
                        setName(c.name || '');
                        setParentId(c.parentId || '');
                        setDescription(c.description || '');
                        setOrder(c.order ?? 0);
                      }}
                      className="text-xs font-semibold text-blue-700 hover:underline"
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c._id)}
                      className="text-red-600 hover:bg-red-50 p-1 rounded inline-flex align-middle"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}