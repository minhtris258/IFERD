import { useEffect, useState } from 'react';
import { Tag, Plus, Trash2, FolderTree } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminRequest } from '../../api/adminClient';

export default function TaxonomiesPage() {
  const [tags, setTags] = useState([]);
  const [taxonomies, setTaxonomies] = useState([]);
  const [tagName, setTagName] = useState('');
  const [taxForm, setTaxForm] = useState({
    label: '',
    slug: '',
    postTypes: '',
    hierarchical: false,
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadAll = async () => {
    try {
      const [tRes, txRes] = await Promise.all([
        adminRequest('/admin/tags'),
        adminRequest('/admin/taxonomies'),
      ]);
      setTags(tRes?.data || []);
      setTaxonomies(txRes?.data || []);
    } catch (err) {
      setError(err.message || 'Không tải được dữ liệu phân loại.');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAddTag = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await adminRequest('/admin/tags', { method: 'POST', body: { name: tagName.trim() } });
      setTagName('');
      setMessage('Đã thêm thẻ (Tag).');
      await loadAll();
    } catch (err) {
      setError(err.message || 'Thêm thẻ thất bại.');
    }
  };

  const handleAddTax = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await adminRequest('/admin/taxonomies', {
        method: 'POST',
        body: {
          ...taxForm,
          postTypes: taxForm.postTypes
            .split(',')
            .map((s) => s.trim().toLowerCase())
            .filter(Boolean),
        },
      });
      setTaxForm({ label: '', slug: '', postTypes: '', hierarchical: false });
      setMessage('Đã tạo Custom Taxonomy.');
      await loadAll();
    } catch (err) {
      setError(err.message || 'Tạo Taxonomy thất bại.');
    }
  };

  return (
    <AdminLayout title="Thẻ (Tags) & Custom Taxonomies">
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

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <Tag className="w-4 h-4 text-blue-700" />
            Tags ({tags.length})
          </h2>

          <form onSubmit={handleAddTag} className="flex gap-2">
            <input
              required
              value={tagName}
              onChange={(e) => setTagName(e.target.value)}
              placeholder="Tên thẻ mới..."
              className="flex-1 px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 bg-blue-800 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-semibold"
            >
              <Plus className="w-4 h-4" />
              Thêm
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <span
                key={t._id}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-xs font-medium text-slate-800"
              >
                #{t.name}
                <button
                  type="button"
                  onClick={async () => {
                    await adminRequest(`/admin/tags/${t._id}`, { method: 'DELETE' });
                    loadAll();
                  }}
                  className="text-red-500 hover:text-red-700"
                  title="Xóa thẻ"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <FolderTree className="w-4 h-4 text-blue-700" />
            Custom Taxonomies ({taxonomies.length})
          </h2>

          <form onSubmit={handleAddTax} className="space-y-2.5">
            <input
              required
              value={taxForm.label}
              onChange={(e) => setTaxForm((p) => ({ ...p, label: e.target.value }))}
              placeholder="Tên hiển thị (VD: Lĩnh vực) *"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <input
              value={taxForm.slug}
              onChange={(e) => setTaxForm((p) => ({ ...p, slug: e.target.value }))}
              placeholder="Slug (tự sinh nếu trống)"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <input
              value={taxForm.postTypes}
              onChange={(e) => setTaxForm((p) => ({ ...p, postTypes: e.target.value }))}
              placeholder="Post Types (VD: news, research_project)"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={taxForm.hierarchical}
                onChange={(e) => setTaxForm((p) => ({ ...p, hierarchical: e.target.checked }))}
              />
              Phân cấp cha-con (giống Category)
            </label>
            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-xl text-xs font-semibold"
            >
              Tạo Taxonomy
            </button>
          </form>

          <div className="divide-y divide-slate-100 text-sm">
            {taxonomies.map((tx) => (
              <div key={tx._id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-slate-900">{tx.label}</div>
                  <div className="text-xs text-slate-500 font-mono">
                    {tx.slug} • {tx.postTypes?.join(', ') || 'all'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await adminRequest(`/admin/taxonomies/${tx._id}`, { method: 'DELETE' });
                    loadAll();
                  }}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                  title="Xóa taxonomy"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}