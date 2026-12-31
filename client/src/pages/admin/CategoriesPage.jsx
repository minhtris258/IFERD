import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminRequest } from '../../api/adminClient';

function getParentId(cat) {
  if (!cat?.parentId) return '';
  return typeof cat.parentId === 'object' ? String(cat.parentId._id || '') : String(cat.parentId);
}

function buildCategoryTreeRows(items = []) {
  const byId = new Map();
  const childrenMap = new Map();

  for (const item of items) {
    const id = String(item._id);
    byId.set(id, item);
  }

  for (const item of items) {
    const pid = getParentId(item);
    const key = pid && byId.has(pid) ? pid : '__root__';
    if (!childrenMap.has(key)) childrenMap.set(key, []);
    childrenMap.get(key).push(item);
  }

  const sortSiblings = (a, b) => {
    const orderDiff = (a.order ?? 0) - (b.order ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return String(a.name || '').localeCompare(String(b.name || ''), 'vi');
  };

  for (const list of childrenMap.values()) {
    list.sort(sortSiblings);
  }

  const rows = [];
  const visited = new Set();

  const walk = (parentKey, depth) => {
    const list = childrenMap.get(parentKey) || [];
    for (const node of list) {
      const id = String(node._id);
      if (visited.has(id)) continue;
      visited.add(id);
      rows.push({ ...node, depth, parentIdNormalized: getParentId(node) });
      walk(id, depth + 1);
    }
  };

  walk('__root__', 0);

  // Phòng hờ nếu có node bị cô lập do chu trình
  for (const item of items) {
    const id = String(item._id);
    if (!visited.has(id)) {
      rows.push({ ...item, depth: item.depth || 0, parentIdNormalized: getParentId(item) });
    }
  }

  return rows;
}

function collectDescendantIds(rows, rootId) {
  const blocked = new Set([String(rootId)]);
  let added = true;
  while (added) {
    added = false;
    for (const r of rows) {
      const id = String(r._id);
      if (!blocked.has(id) && r.parentIdNormalized && blocked.has(r.parentIdNormalized)) {
        blocked.add(id);
        added = true;
      }
    }
  }
  return blocked;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [parentId, setParentId] = useState('');
  const [description, setDescription] = useState('');
  const [order, setOrder] = useState(0);
  const [editingId, setEditingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [keyword, setKeyword] = useState('');
  const [collapsed, setCollapsed] = useState(() => new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadCategories = async () => {
    try {
      const res = await adminRequest('/admin/categories');
      setCategories(res?.data || []);
    } catch (err) {
      setError(err.message || 'Không tải được danh mục.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const treeRows = useMemo(() => buildCategoryTreeRows(categories), [categories]);

  const blockedParentIds = useMemo(
    () => (editingId ? collectDescendantIds(treeRows, editingId) : new Set()),
    [treeRows, editingId]
  );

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
    setSaving(true);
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
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async ({ _id, name: label }) => {
    if (!window.confirm(`Xóa danh mục "${label}"?`)) return;
    setError('');
    setMessage('');
    try {
      await adminRequest(`/admin/categories/${_id}`, { method: 'DELETE' });
      if (editingId === _id) resetForm();
      setMessage(`Đã xóa danh mục "${label}".`);
      await loadCategories();
    } catch (err) {
      setError(err.message || 'Không thể xóa danh mục.');
    }
  };

  const parentIds = new Set(treeRows.map((c) => c.parentIdNormalized).filter(Boolean));
  const term = keyword.trim().toLowerCase();
  let hiddenBelow = Infinity;
  const visibleRows = term
    ? treeRows.filter((c) => String(c.name).toLowerCase().includes(term))
    : treeRows.filter((c) => {
        if (c.depth > hiddenBelow) return false;
        hiddenBelow = collapsed.has(String(c._id)) ? c.depth : Infinity;
        return true;
      });

  const toggle = (id) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const focusForm = () =>
    requestAnimationFrame(() => {
      const el = document.getElementById('category-name');
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el?.focus({ preventScroll: true });
    });

  const startEdit = (c) => {
    setEditingId(c._id);
    setName(c.name || '');
    setParentId(getParentId(c));
    setDescription(c.description || '');
    setOrder(c.order ?? 0);
    focusForm();
  };

  const addChild = (c) => {
    resetForm();
    setParentId(String(c._id));
    focusForm();
  };

  const input =
    'mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-normal bg-white focus:outline-none focus:ring-2 focus:ring-blue-500';
  const label = 'block text-sm font-semibold text-slate-700';
  const action =
    'inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold focus-visible:ring-2 focus-visible:ring-blue-500';

  return (
    <AdminLayout title="Danh mục">
      <div aria-live="polite">
        {message && <div className="mb-4 rounded-lg border-l-4 border-emerald-500 bg-white p-3 text-sm">{message}</div>}
        {error && <div className="mb-4 rounded-lg border-l-4 border-red-500 bg-white p-3 text-sm text-red-700">{error}</div>}
      </div>

      <div className="grid lg:grid-cols-[320px_minmax(0,1fr)] gap-5 items-start">
        <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="font-bold text-slate-900">{editingId ? 'Sửa danh mục' : 'Thêm danh mục mới'}</h2>
          <label className={label}>
            Tên danh mục *
            <input id="category-name" required value={name} onChange={(e) => setName(e.target.value)} className={input} />
          </label>
          <label className={label}>
            Danh mục cha
            <select value={parentId} onChange={(e) => setParentId(e.target.value)} className={input}>
              <option value="">Không có (danh mục gốc)</option>
              {treeRows
                .filter((c) => !blockedParentIds.has(String(c._id)))
                .map((c) => (
                  <option key={c._id} value={c._id}>
                    {'— '.repeat(c.depth || 0)}{c.name}
                  </option>
                ))}
            </select>
          </label>
          <label className={label}>
            Mô tả
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={input} />
          </label>
          <label className={label}>
            Thứ tự hiển thị
            <input type="number" value={order} onChange={(e) => setOrder(e.target.value)} className={input} />
            <span className="text-xs font-normal text-slate-500">Số nhỏ đứng trước.</span>
          </label>
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="flex-1 rounded-lg bg-blue-700 py-2.5 text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-60">
              {saving ? 'Đang lưu...' : editingId ? 'Cập nhật' : 'Thêm danh mục'}
            </button>
            {(editingId || parentId || name) && (
              <button type="button" onClick={resetForm} className="rounded-lg border border-slate-300 px-4 text-sm">
                Hủy
              </button>
            )}
          </div>
        </form>

        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-3">
            <span className="text-sm font-semibold text-slate-700">{categories.length} danh mục</span>
            <input
              type="search"
              aria-label="Tìm danh mục"
              placeholder="Tìm danh mục..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full sm:w-64 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
          </div>

          {loading && <div className="p-8 text-center text-sm text-slate-500">Đang tải...</div>}
          {!loading && visibleRows.length === 0 && (
            <div className="p-8 text-center text-sm text-slate-500">
              {term ? 'Không tìm thấy danh mục phù hợp.' : 'Chưa có danh mục. Hãy thêm danh mục đầu tiên.'}
            </div>
          )}

          <ul className="divide-y divide-slate-100">
            {visibleRows.map((c) => {
              const id = String(c._id);
              return (
                <li key={id} className={`flex flex-wrap items-center gap-2 px-3 py-2 ${editingId === c._id ? 'bg-blue-50' : 'hover:bg-slate-50'}`}>
                  <div className="flex min-w-[180px] flex-1 items-center gap-1.5" style={{ paddingLeft: term ? 0 : c.depth * 24 }}>
                    {parentIds.has(id) && !term ? (
                      <button type="button" onClick={() => toggle(id)} aria-expanded={!collapsed.has(id)} aria-label={`Mở hoặc đóng ${c.name}`} className="rounded p-1 text-slate-500 hover:bg-slate-200">
                        {collapsed.has(id) ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                      </button>
                    ) : (
                      <span className="w-6 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className={`text-sm text-slate-900 ${c.depth === 0 ? 'font-semibold' : ''}`}>{c.name}</div>
                      <div className="truncate text-xs text-slate-400">/{String(c.path || c.slug || '').replace(/^\//, '')}</div>
                    </div>
                  </div>
                  <button type="button" onClick={() => addChild(c)} className={`${action} text-slate-600 hover:bg-slate-200`}>
                    <Plus size={14} /> Mục con
                  </button>
                  <button type="button" onClick={() => startEdit(c)} className={`${action} text-blue-700 hover:bg-blue-100`}>
                    <Pencil size={14} /> Sửa
                  </button>
                  <button type="button" onClick={() => handleDelete(c)} aria-label={`Xóa ${c.name}`} className={`${action} text-red-600 hover:bg-red-50`}>
                    <Trash2 size={14} /> Xóa
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </AdminLayout>
  );
}
