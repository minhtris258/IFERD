import { useEffect, useState } from 'react';
import { Plus, Trash2, Copy } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminRequest } from '../../api/adminClient';
import { notify } from '../../utils/notify';

export default function BlocksPage() {
  const [blocks, setBlocks] = useState([]);
  const [form, setForm] = useState({ title: '', slug: '', description: '', html: '' });

  const load = async (skipCache = false) => {
    try {
      const res = await adminRequest('/admin/blocks', { skipCache });
      setBlocks(res?.data || []);
    } catch (err) {
      notify.error(err?.message || 'Không tải được danh sách block.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await adminRequest('/admin/blocks', { method: 'POST', body: form });
      setForm({ title: '', slug: '', description: '', html: '' });
      notify.success('Đã tạo Reusable Block.');
      await load(true);
    } catch (err) {
      notify.error(err?.message || 'Tạo block thất bại.');
    }
  };

  const handleCopy = async (slug) => {
    try {
      await navigator.clipboard?.writeText(`[block slug="${slug}"]`);
      notify.success('Đã sao chép shortcode.');
    } catch {
      notify.warn('Không thể sao chép tự động.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa block này?')) return;
    try {
      await adminRequest(`/admin/blocks/${id}`, { method: 'DELETE' });
      notify.success('Đã xóa block.');
      await load(true);
    } catch (err) {
      notify.error(err?.message || 'Xóa block thất bại.');
    }
  };

  return (
    <AdminLayout title="Reusable Blocks & Shortcodes">
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCreate}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm"
        >
          <h2 className="font-bold text-slate-900">Tạo Block tái sử dụng</h2>
          <input
            required
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="Tiêu đề *"
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
          />
          <input
            value={form.slug}
            onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
            placeholder="Slug (tự sinh nếu trống)"
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
          />
          <textarea
            rows={6}
            value={form.html}
            onChange={(e) => setForm((p) => ({ ...p, html: e.target.value }))}
            placeholder="Nội dung HTML của block..."
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-mono"
          />
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 bg-blue-800 hover:bg-blue-700 text-white py-2.5 rounded-xl text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            Tạo Block
          </button>
        </form>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-sm">
          {blocks.map((b) => (
            <div key={b._id} className="p-4 flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-sm text-slate-900">{b.title}</div>
                <div className="text-xs font-mono text-blue-700 mt-0.5">
                  [block slug=&quot;{b.slug}&quot;]
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => handleCopy(b.slug)}
                  className="p-2 rounded-lg hover:bg-slate-100"
                  title="Copy shortcode"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(b._id)}
                  className="p-2 rounded-lg hover:bg-red-50 text-red-600"
                  title="Xóa block"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}