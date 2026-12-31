import { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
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
  const [keyword, setKeyword] = useState('');
  const [postTypes, setPostTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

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
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    adminRequest('/admin/post-types')
      .then((res) => setPostTypes(res?.data || []))
      .catch(() => setError('Không tải được danh sách loại nội dung.'));
  }, []);

  const handleAddTag = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);
    try {
      await adminRequest('/admin/tags', { method: 'POST', body: { name: tagName.trim() } });
      setTagName('');
      setMessage('Đã thêm thẻ (Tag).');
      await loadAll();
    } catch (err) {
      setError(err.message || 'Thêm thẻ thất bại.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddTax = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);
    try {
      await adminRequest('/admin/taxonomies', {
        method: 'POST',
        body: {
          ...taxForm,
          postTypes: taxForm.postTypes ? taxForm.postTypes.split(',') : [],
        },
      });
      setTaxForm({ label: '', slug: '', postTypes: '', hierarchical: false });
      setMessage('Đã tạo Custom Taxonomy.');
      await loadAll();
    } catch (err) {
      setError(err.message || 'Tạo Taxonomy thất bại.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (path, label) => {
    if (!window.confirm(`Xóa "${label}"?`)) return;
    setError('');
    setMessage('');
    try {
      await adminRequest(path, { method: 'DELETE' });
      setMessage(`Đã xóa "${label}".`);
      await loadAll();
    } catch (err) {
      setError(err.message || 'Không thể xóa.');
    }
  };

  const picked = taxForm.postTypes ? taxForm.postTypes.split(',') : [];
  const togglePostType = (slug) =>
    setTaxForm((p) => {
      const list = p.postTypes ? p.postTypes.split(',') : [];
      const next = list.includes(slug) ? list.filter((x) => x !== slug) : [...list, slug];
      return { ...p, postTypes: next.join(',') };
    });
  const typeName = (slug) => postTypes.find((t) => t.slug === slug)?.label || slug;
  const shownTags = tags.filter((t) => t.name.toLowerCase().includes(keyword.trim().toLowerCase()));

  const card = 'rounded-xl border border-slate-200 bg-white p-5 space-y-4';
  const input =
    'w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-normal focus:outline-none focus:ring-2 focus:ring-blue-500';
  const label = 'block space-y-1 text-sm font-semibold text-slate-700';
  const primary =
    'rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-60';
  const empty = (text) => <div className="py-6 text-center text-sm text-slate-500">{loading ? 'Đang tải...' : text}</div>;

  return (
    <AdminLayout title="Thẻ & phân loại">
      <div aria-live="polite">
        {message && <div className="mb-4 rounded-lg border-l-4 border-emerald-500 bg-white p-3 text-sm">{message}</div>}
        {error && <div className="mb-4 rounded-lg border-l-4 border-red-500 bg-white p-3 text-sm text-red-700">{error}</div>}
      </div>

      <div className="grid xl:grid-cols-2 gap-5 items-start">
        <section className={card}>
          <div>
            <h2 className="font-bold text-slate-900">Thẻ ({tags.length})</h2>
            <p className="text-sm text-slate-500">Từ khóa gắn vào bài viết để người đọc tìm bài liên quan.</p>
          </div>
          <form onSubmit={handleAddTag} className="flex gap-2">
            <input required aria-label="Tên thẻ mới" placeholder="Tên thẻ mới" value={tagName} onChange={(e) => setTagName(e.target.value)} className={input} />
            <button type="submit" disabled={saving} className={primary}>Thêm</button>
          </form>
          <input type="search" aria-label="Tìm thẻ" placeholder="Tìm thẻ..." value={keyword} onChange={(e) => setKeyword(e.target.value)} className={input} />
          {shownTags.length === 0 && empty(keyword ? 'Không tìm thấy thẻ.' : 'Chưa có thẻ nào.')}
          <div className="flex flex-wrap gap-2">
            {shownTags.map((t) => (
              <span key={t._id} className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 py-1 pl-3 pr-1 text-sm">
                {t.name}
                <button type="button" aria-label={`Xóa thẻ ${t.name}`} onClick={() => remove(`/admin/tags/${t._id}`, t.name)} className="rounded-full p-1 text-slate-400 hover:bg-red-100 hover:text-red-600">
                  <X size={14} />
                </button>
              </span>
            ))}
          </div>
        </section>

        <section className={card}>
          <div>
            <h2 className="font-bold text-slate-900">Bộ phân loại riêng ({taxonomies.length})</h2>
            <p className="text-sm text-slate-500">Ví dụ: Lĩnh vực, Cấp đề tài.</p>
          </div>
          <form onSubmit={handleAddTax} className="space-y-3">
            <label className={label}>
              Tên hiển thị *
              <input required value={taxForm.label} onChange={(e) => setTaxForm((p) => ({ ...p, label: e.target.value }))} className={input} />
            </label>
            <label className={label}>
              Slug
              <input placeholder="Tự sinh nếu để trống" value={taxForm.slug} onChange={(e) => setTaxForm((p) => ({ ...p, slug: e.target.value }))} className={input} />
            </label>
            <fieldset>
              <legend className="mb-1 text-sm font-semibold text-slate-700">Áp dụng cho loại nội dung</legend>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {postTypes.map((pt) => (
                  <label key={pt.slug} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={picked.includes(pt.slug)} onChange={() => togglePostType(pt.slug)} />
                    {pt.label}
                  </label>
                ))}
              </div>
              <p className="mt-1 text-xs text-slate-500">Không chọn mục nào thì không giới hạn loại.</p>
            </fieldset>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={taxForm.hierarchical} onChange={(e) => setTaxForm((p) => ({ ...p, hierarchical: e.target.checked }))} />
              Có cấp cha - con
            </label>
            <button type="submit" disabled={saving} className={`${primary} w-full`}>Tạo bộ phân loại</button>
          </form>

          {taxonomies.length === 0 && empty('Chưa có bộ phân loại nào.')}
          <ul className="divide-y divide-slate-100 border-t border-slate-100">
            {taxonomies.map((tx) => (
              <li key={tx._id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900">{tx.label}</div>
                  <div className="text-xs text-slate-500">
                    /{tx.slug} • {tx.postTypes?.map(typeName).join(', ') || 'Không giới hạn'}
                    {tx.hierarchical && ' • Phân cấp'}
                  </div>
                </div>
                <button type="button" onClick={() => remove(`/admin/taxonomies/${tx._id}`, tx.label)} className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">
                  <Trash2 size={14} /> Xóa
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </AdminLayout>
  );
}
