import { useEffect, useMemo, useState } from 'react';
import {
    Menu,
    Plus,
    Save,
    Trash2,
    ArrowUp,
    ArrowDown,
    IndentIncrease,
    IndentDecrease,
    FolderTree,
    FileText,
    FileCode2,
    Link2,
    Eye,
    EyeOff,
    ChevronRight,
    SlidersHorizontal,
    Layers,
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminRequest } from '../../api/adminClient';

const LEVEL_STYLES = [
    'border-l-4 border-l-blue-700 bg-white',
    'border-l-4 border-l-sky-500 bg-slate-50/90',
    'border-l-4 border-l-amber-500 bg-amber-50/40',
    'border-l-4 border-l-slate-400 bg-slate-50',
];

function makeId() {
    return `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function normalizeParentId(parentId) {
    if (!parentId) return '';
    return typeof parentId === 'object' ? String(parentId._id || parentId.id || '') : String(parentId);
}

/**
 * Sắp xếp mảng phân cấp bất kỳ (Category, Page, Menu item) để con luôn nằm ngay dưới cha
 * theo thứ tự `order`, sau đó theo nhãn/tên, đồng thời xử lý an toàn node cô lập hoặc chu trình.
 */
function buildTreeRows(items = [], { idKey = '_id', labelKey = 'name' } = {}) {
    const byId = new Map();
    const childrenMap = new Map();

    for (const item of items) {
        const id = String(item[idKey] ?? '');
        if (!id) continue;
        byId.set(id, item);
    }

    for (const item of items) {
        const pid = normalizeParentId(item.parentId);
        const key = pid && byId.has(pid) ? pid : '__root__';
        if (!childrenMap.has(key)) childrenMap.set(key, []);
        childrenMap.get(key).push(item);
    }

    const sortSiblings = (a, b) => {
        const orderDiff = (a.order ?? 0) - (b.order ?? 0);
        if (orderDiff !== 0) return orderDiff;
        return String(a[labelKey] || '').localeCompare(String(b[labelKey] || ''), 'vi');
    };

    for (const list of childrenMap.values()) {
        list.sort(sortSiblings);
    }

    const rows = [];
    const visited = new Set();

    const walk = (parentKey, depth) => {
        const list = childrenMap.get(parentKey) || [];
        for (const node of list) {
            const id = String(node[idKey] ?? '');
            if (!id || visited.has(id)) continue;
            visited.add(id);
            rows.push({ ...node, depth, parentIdNormalized: normalizeParentId(node.parentId) });
            walk(id, depth + 1);
        }
    };

    walk('__root__', 0);

    for (const item of items) {
        const id = String(item[idKey] ?? '');
        if (id && !visited.has(id)) {
            rows.push({
                ...item,
                depth: item.depth || 0,
                parentIdNormalized: normalizeParentId(item.parentId),
            });
        }
    }

    return rows;
}

function collectDescendantIds(items, rootId, set = new Set()) {
    for (const it of items) {
        if (it.parentId === rootId && !set.has(it.id)) {
            set.add(it.id);
            collectDescendantIds(items, it.id, set);
        }
    }
    return set;
}

export default function MenusPage() {
    const [menuItems, setMenuItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [postTypes, setPostTypes] = useState([]);
    const [pages, setPages] = useState([]);
    const [posts, setPosts] = useState([]);
    const [activeEditId, setActiveEditId] = useState('');

    const [selectedCatId, setSelectedCatId] = useState('');
    const [selectedPostTypeSlug, setSelectedPostTypeSlug] = useState('');
    const [selectedPageId, setSelectedPageId] = useState('');
    const [selectedPostId, setSelectedPostId] = useState('');
    const [customLabel, setCustomLabel] = useState('');
    const [customUrl, setCustomUrl] = useState('');
    const [newParentId, setNewParentId] = useState('');
    const [target, setTarget] = useState('_self');

    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;
        Promise.all([
            adminRequest('/admin/site-setting').catch(() => ({ data: {} })),
            adminRequest('/admin/categories').catch(() => ({ data: [] })),
            adminRequest('/admin/post-types').catch(() => ({ data: [] })),
            adminRequest('/admin/pages').catch(() => ({ data: [] })),
            adminRequest('/admin/posts?status=published&limit=50').catch(() => ({ data: [] })),
        ]).then(([sRes, cRes, ptRes, pgRes, pRes]) => {
            if (!active) return;
            const rawMenu = Array.isArray(sRes?.data?.headerMenu) ? sRes.data.headerMenu : [];
            setMenuItems(
                rawMenu.map((m, idx) => ({
                    ...m,
                    parentId: m.parentId || null,
                    order: m.order ?? idx,
                }))
            );
            setCategories(cRes?.data || []);
            setPostTypes((ptRes?.data || []).filter((t) => t.isActive !== false));
            setPages(pgRes?.data || []);
            setPosts(pRes?.data || []);
        });
        return () => {
            active = false;
        };
    }, []);

    const flatMenu = useMemo(
        () => buildTreeRows(menuItems, { idKey: 'id', labelKey: 'label' }),
        [menuItems]
    );
    const treeCategories = useMemo(
        () => buildTreeRows(categories, { idKey: '_id', labelKey: 'name' }),
        [categories]
    );
    const treePages = useMemo(
        () => buildTreeRows(pages, { idKey: '_id', labelKey: 'title' }),
        [pages]
    );

    const addItem = ({ label, type, url, refId = '' }) => {
        if (!label?.trim() || !url?.trim()) return;
        const parentKey = newParentId || null;
        const nextItem = {
            id: makeId(),
            label: label.trim(),
            type,
            url: url.trim(),
            refId,
            parentId: parentKey,
            target,
            order: menuItems.filter((x) => (x.parentId || null) === parentKey).length,
            isActive: true,
        };
        setMenuItems((prev) => [...prev, nextItem]);
        setActiveEditId(nextItem.id);
        setMessage(`Đã thêm "${nextItem.label}". Nhớ bấm Lưu Menu Header.`);
    };

    const handleAddCategory = () => {
        const cat = treeCategories.find((c) => c._id === selectedCatId);
        if (!cat) return;
        addItem({
            label: cat.name,
            type: 'category',
            url: `/categories/${cat.slug}`,
            refId: cat._id,
        });
        setSelectedCatId('');
    };

    const handleAddPostType = () => {
        const pt = postTypes.find((t) => t.slug === selectedPostTypeSlug);
        if (!pt) return;
        addItem({
            label: pt.label,
            type: 'post_type',
            url: `/post-types/${pt.slug}`,
            refId: pt._id || pt.slug,
        });
        setSelectedPostTypeSlug('');
    };

    const handleAddPage = () => {
        const pg = treePages.find((p) => p._id === selectedPageId);
        if (!pg) return;
        addItem({
            label: pg.title,
            type: 'page',
            url: `/pages/${pg.slug}`,
            refId: pg._id,
        });
        setSelectedPageId('');
    };

    const handleAddPost = () => {
        const post = posts.find((p) => p._id === selectedPostId);
        if (!post) return;
        addItem({
            label: post.title,
            type: 'post',
            url: `/posts/${post.slug}`,
            refId: post._id,
        });
        setSelectedPostId('');
    };

    const handleAddCustom = (e) => {
        e.preventDefault();
        addItem({ label: customLabel, type: 'custom', url: customUrl });
        setCustomLabel('');
        setCustomUrl('');
    };

    const updateField = (id, field, value) => {
        setMenuItems((prev) =>
            prev.map((it) => (it.id === id ? { ...it, [field]: value } : it))
        );
    };

    const moveWithinParent = (id, delta) => {
        setMenuItems((prev) => {
            const targetItem = prev.find((x) => x.id === id);
            if (!targetItem) return prev;
            const pKey = targetItem.parentId || null;
            const siblings = prev
                .filter((x) => (x.parentId || null) === pKey)
                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
            const idx = siblings.findIndex((x) => x.id === id);
            const nextIdx = idx + delta;
            if (nextIdx < 0 || nextIdx >= siblings.length) return prev;

            const copy = [...siblings];
            const [picked] = copy.splice(idx, 1);
            copy.splice(nextIdx, 0, picked);

            const orderMap = new Map(copy.map((it, i) => [it.id, i]));
            return prev.map((it) =>
                orderMap.has(it.id) ? { ...it, order: orderMap.get(it.id) } : it
            );
        });
    };

    const indentItem = (id) => {
        setMenuItems((prev) => {
            const targetItem = prev.find((x) => x.id === id);
            if (!targetItem) return prev;
            const pKey = targetItem.parentId || null;
            const siblings = prev
                .filter((x) => (x.parentId || null) === pKey)
                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
            const idx = siblings.findIndex((x) => x.id === id);
            if (idx <= 0) return prev;

            const newParent = siblings[idx - 1];
            const newOrder = prev.filter((x) => x.parentId === newParent.id).length;
            return prev.map((it) =>
                it.id === id ? { ...it, parentId: newParent.id, order: newOrder } : it
            );
        });
    };

    const outdentItem = (id) => {
        setMenuItems((prev) => {
            const targetItem = prev.find((x) => x.id === id);
            if (!targetItem || !targetItem.parentId) return prev;
            const parent = prev.find((x) => x.id === targetItem.parentId);
            const grandParentId = parent?.parentId || null;
            const newOrder = prev.filter((x) => (x.parentId || null) === grandParentId).length;
            return prev.map((it) =>
                it.id === id ? { ...it, parentId: grandParentId, order: newOrder } : it
            );
        });
    };

    const removeItem = (id) => {
        setMenuItems((prev) => {
            const blocked = collectDescendantIds(prev, id);
            blocked.add(id);
            return prev.filter((it) => !blocked.has(it.id));
        });
        if (activeEditId === id) setActiveEditId('');
    };

    const handleSave = async () => {
        setSaving(true);
        setError('');
        setMessage('');
        try {
            const normalized = flatMenu.map((it, idx) => ({
                id: it.id,
                label: it.label,
                type: it.type,
                url: it.url,
                target: it.target || '_self',
                refId: it.refId || '',
                parentId: it.parentId || null,
                order: it.order ?? idx,
                isActive: it.isActive !== false,
            }));
            await adminRequest('/admin/site-setting', {
                method: 'PATCH',
                body: { headerMenu: normalized },
            });
            setMessage('Đã lưu cấu trúc Menu đa cấp.');
        } catch (err) {
            setError(err.message || 'Lưu menu thất bại.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <AdminLayout title="Quản lý Menu đa cấp">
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
                {/* Cột trái: Thêm mục vào menu */}
                <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-6">
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-sm">
                        <label className="block text-xs font-bold text-slate-600 uppercase">
                            Thêm vào cấp
                        </label>
                        <select
                            value={newParentId}
                            onChange={(e) => setNewParentId(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                        >
                            <option value="">Cấp 1 (Mục gốc)</option>
                            {flatMenu.map((m) => (
                                <option key={m.id} value={m.id}>
                                    {'— '.repeat(m.depth)}
                                    {m.depth > 0 ? '↳ ' : ''}
                                    {m.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 shadow-sm">
                        <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                            <FileCode2 className="w-4 h-4 text-blue-700" />
                            Trang (Page)
                        </div>
                        <select
                            value={selectedPageId}
                            onChange={(e) => setSelectedPageId(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                        >
                            <option value="">Chọn trang...</option>
                            {treePages.map((pg) => (
                                <option key={pg._id} value={pg._id}>
                                    {'— '.repeat(pg.depth || 0)}
                                    {pg.depth > 0 ? '↳ ' : ''}
                                    {pg.title} {pg.status !== 'published' ? `(${pg.status})` : ''}
                                </option>
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={handleAddPage}
                            className="w-full inline-flex items-center justify-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 font-semibold py-2 rounded-xl text-xs"
                        >
                            <Plus className="w-4 h-4" />
                            Thêm trang
                        </button>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 shadow-sm">
                        <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                            <Layers className="w-4 h-4 text-blue-700" />
                            Loại nội dung (Post Type)
                        </div>
                        <select
                            value={selectedPostTypeSlug}
                            onChange={(e) => setSelectedPostTypeSlug(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                        >
                            <option value="">Chọn Post Type...</option>
                            {postTypes.map((t) => (
                                <option key={t._id || t.slug} value={t.slug}>
                                    {t.label} ({t.slug})
                                </option>
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={handleAddPostType}
                            className="w-full inline-flex items-center justify-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 font-semibold py-2 rounded-xl text-xs"
                        >
                            <Plus className="w-4 h-4" />
                            Thêm Post Type
                        </button>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 shadow-sm">
                        <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                            <FolderTree className="w-4 h-4 text-blue-700" />
                            Danh mục
                        </div>
                        <select
                            value={selectedCatId}
                            onChange={(e) => setSelectedCatId(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                        >
                            <option value="">Chọn danh mục...</option>
                            {treeCategories.map((c) => (
                                <option key={c._id} value={c._id}>
                                    {'— '.repeat(c.depth || 0)}
                                    {c.depth > 0 ? '↳ ' : ''}
                                    {c.name}
                                </option>
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={handleAddCategory}
                            className="w-full inline-flex items-center justify-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 font-semibold py-2 rounded-xl text-xs"
                        >
                            <Plus className="w-4 h-4" />
                            Thêm danh mục
                        </button>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 shadow-sm">
                        <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                            <FileText className="w-4 h-4 text-blue-700" />
                            Bài viết
                        </div>
                        <select
                            value={selectedPostId}
                            onChange={(e) => setSelectedPostId(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                        >
                            <option value="">Chọn bài viết đã xuất bản...</option>
                            {posts.map((p) => (
                                <option key={p._id} value={p._id}>
                                    {p.title}
                                </option>
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={handleAddPost}
                            className="w-full inline-flex items-center justify-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 font-semibold py-2 rounded-xl text-xs"
                        >
                            <Plus className="w-4 h-4" />
                            Thêm bài viết
                        </button>
                    </div>

                    <form
                        onSubmit={handleAddCustom}
                        className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 shadow-sm"
                    >
                        <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                            <Link2 className="w-4 h-4 text-blue-700" />
                            Liên kết tùy chỉnh
                        </div>
                        <input
                            required
                            type="text"
                            value={customLabel}
                            onChange={(e) => setCustomLabel(e.target.value)}
                            placeholder="Tên hiển thị *"
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                        />
                        <input
                            required
                            type="text"
                            value={customUrl}
                            onChange={(e) => setCustomUrl(e.target.value)}
                            placeholder="/gioi-thieu hoặc https://..."
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                        />
                        <select
                            value={target}
                            onChange={(e) => setTarget(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white"
                        >
                            <option value="_self">Mở cùng tab</option>
                            <option value="_blank">Mở tab mới</option>
                        </select>
                        <button
                            type="submit"
                            className="w-full inline-flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2 rounded-xl text-xs"
                        >
                            <Plus className="w-4 h-4" />
                            Thêm liên kết
                        </button>
                    </form>
                </aside>

                {/* Cột phải: Cây menu gọn, bấm để mở sửa */}
                <section className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                        <div className="flex items-center gap-2 font-bold text-slate-900">
                            <Menu className="w-4 h-4 text-blue-700" />
                            Cây Header Menu ({flatMenu.length} mục)
                        </div>
                        <button
                            type="button"
                            disabled={saving}
                            onClick={handleSave}
                            className="inline-flex items-center gap-1.5 bg-blue-800 hover:bg-blue-700 disabled:opacity-60 text-white font-bold px-4 py-2 rounded-xl text-xs"
                        >
                            <Save className="w-4 h-4" />
                            {saving ? 'Đang lưu...' : 'Lưu Menu Header'}
                        </button>
                    </div>

                    <div className="flex flex-wrap gap-3 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-blue-700" /> Cấp 1
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Cấp 2
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Cấp 3+
                        </span>
                    </div>

                    <div className="space-y-2">
                        {flatMenu.map((item) => {
                            const isEditing = activeEditId === item.id;
                            const blockedIds = collectDescendantIds(menuItems, item.id);
                            blockedIds.add(item.id);
                            const styleClass = LEVEL_STYLES[Math.min(item.depth, LEVEL_STYLES.length - 1)];

                            return (
                                <div
                                    key={item.id}
                                    className={`rounded-xl border border-slate-200 transition ${styleClass}`}
                                    style={{ marginLeft: `${Math.min(item.depth, 4) * 20}px` }}
                                >
                                    <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                                        <div className="min-w-0 flex items-center gap-2">
                                            {item.depth > 0 && (
                                                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                            )}
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-semibold text-sm text-slate-900 truncate">
                                                        {item.label}
                                                    </span>
                                                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700 shrink-0">
                                                        Cấp {item.depth + 1}
                                                    </span>
                                                    <span className="text-[10px] text-slate-400 hidden sm:inline">
                                                        {item.type}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-slate-500 truncate">{item.url}</div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-0.5 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => moveWithinParent(item.id, -1)}
                                                className="p-1.5 rounded-lg hover:bg-slate-200/70 text-slate-600"
                                                title="Lên"
                                            >
                                                <ArrowUp className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => moveWithinParent(item.id, 1)}
                                                className="p-1.5 rounded-lg hover:bg-slate-200/70 text-slate-600"
                                                title="Xuống"
                                            >
                                                <ArrowDown className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => indentItem(item.id)}
                                                className="p-1.5 rounded-lg hover:bg-blue-100 text-blue-700"
                                                title="Thụt vào (thành mục con)"
                                            >
                                                <IndentIncrease className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => outdentItem(item.id)}
                                                className="p-1.5 rounded-lg hover:bg-blue-100 text-blue-700"
                                                title="Đưa ra (lên cấp trên)"
                                            >
                                                <IndentDecrease className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    updateField(item.id, 'isActive', item.isActive === false)
                                                }
                                                className="p-1.5 rounded-lg hover:bg-slate-200/70"
                                                title="Ẩn/Hiện"
                                            >
                                                {item.isActive !== false ? (
                                                    <Eye className="w-3.5 h-3.5 text-emerald-700" />
                                                ) : (
                                                    <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                                                )}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setActiveEditId(isEditing ? '' : item.id)}
                                                className={`p-1.5 rounded-lg ${
                                                    isEditing
                                                        ? 'bg-blue-800 text-white'
                                                        : 'hover:bg-slate-200/70 text-slate-600'
                                                }`}
                                                title="Sửa chi tiết"
                                            >
                                                <SlidersHorizontal className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => removeItem(item.id)}
                                                className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                                                title="Xóa (kèm mục con)"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>

                                    {isEditing && (
                                        <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-200/70 grid sm:grid-cols-3 gap-2.5 bg-white/80 rounded-b-xl">
                                            <label className="text-xs text-slate-600 space-y-1">
                                                <span>Nhãn hiển thị</span>
                                                <input
                                                    type="text"
                                                    value={item.label}
                                                    onChange={(e) => updateField(item.id, 'label', e.target.value)}
                                                    className="w-full px-2.5 py-1.5 text-sm bg-white border border-slate-300 rounded-lg"
                                                />
                                            </label>
                                            <label className="text-xs text-slate-600 space-y-1">
                                                <span>Đường dẫn</span>
                                                <input
                                                    type="text"
                                                    value={item.url}
                                                    onChange={(e) => updateField(item.id, 'url', e.target.value)}
                                                    className="w-full px-2.5 py-1.5 text-sm bg-white border border-slate-300 rounded-lg"
                                                />
                                            </label>
                                            <label className="text-xs text-slate-600 space-y-1">
                                                <span>Mục cha</span>
                                                <select
                                                    value={item.parentId || ''}
                                                    onChange={(e) =>
                                                        updateField(item.id, 'parentId', e.target.value || null)
                                                    }
                                                    className="w-full px-2.5 py-1.5 text-sm bg-white border border-slate-300 rounded-lg"
                                                >
                                                    <option value="">Cấp 1 (Không có cha)</option>
                                                    {flatMenu
                                                        .filter((m) => !blockedIds.has(m.id))
                                                        .map((m) => (
                                                            <option key={m.id} value={m.id}>
                                                                {'— '.repeat(m.depth)}
                                                                {m.depth > 0 ? '↳ ' : ''}
                                                                {m.label}
                                                            </option>
                                                        ))}
                                                </select>
                                            </label>
                                        </div>
                                    )}
                                </div>
                            );
                        })}

                        {flatMenu.length === 0 && (
                            <div className="text-sm text-slate-500 py-10 text-center">
                                Chưa có mục menu nào. Chọn Trang, Post Type, danh mục, bài viết hoặc liên kết ở cột bên trái.
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}
