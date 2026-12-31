import { useEffect, useState } from 'react';
import { RefreshCw, UserPlus, Pencil, Lock, Unlock, X } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { getStoredToken } from '../../store/authStore';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api';

const ROLE_OPTIONS = [
  'DIRECTOR',
  'FOUNDING_COUNCIL',
  'VP_ADMIN',
  'VP_SCIENCE',
  'VP_TRAINING',
  'DEPT_HEAD',
  'EDITOR',
  'STAFF',
  'ADVISORY_BOARD',
];

// Ô trong sơ đồ: role = chức danh lãnh đạo, dept = đơn vị
const node = (label, dept, role) => ({ label, dept, role });
const TOP = [
  node('Hội đồng Sáng lập', 'BOARD', 'FOUNDING_COUNCIL'),
  node('Viện trưởng', 'BOARD', 'DIRECTOR'),
  node('Hội đồng Khoa học & Đào tạo (Tư vấn)', 'ADVISORY', 'ADVISORY_BOARD'),
];
const BRANCHES = [
  { head: node('Phó Viện trưởng Quản trị', 'VP_ADMIN', 'VP_ADMIN'), units: [
    node('P. Tổ chức - Hành chính', 'DEPT_HR_ADMIN'),
    node('P. Tài chính Kế toán', 'DEPT_FINANCE'),
  ] },
  { head: node('Phó Viện trưởng Khoa học', 'VP_SCIENCE', 'VP_SCIENCE'), units: [
    node('Nghiên cứu Giáo dục', 'DEPT_EDU_RESEARCH'),
    node('Thông tin - Thư viện', 'DEPT_LIBRARY'),
    node('Ban Khảo thí - Đánh giá', 'DEPT_TESTING'),
  ] },
  { head: node('Phó Viện trưởng Đào tạo - Phát triển', 'VP_TRAINING', 'VP_TRAINING'), units: [
    node('TT Ngoại ngữ - Tư vấn du học', 'CENTER_LANG_ABROAD'),
    node('↳ TT Đào tạo Kỹ năng nghề', 'CENTER_VOCATIONAL'),
    node('TT Số hóa Dữ liệu', 'CENTER_DIGITIZATION'),
  ] },
];
const NODES = [...TOP, ...BRANCHES.flatMap((b) => [b.head, ...b.units])];
const DEPT_OPTIONS = [...new Set(NODES.map((n) => n.dept))];
const LEADER_ROLES = NODES.map((n) => n.role).filter(Boolean);

const inNode = (u, n) =>
  n.role ? u.roleCode === n.role : u.departmentCode === n.dept && !LEADER_ROLES.includes(u.roleCode);

const ROLE_LABELS = {
  DIRECTOR: 'Viện trưởng',
  FOUNDING_COUNCIL: 'Hội đồng Sáng lập',
  VP_ADMIN: 'PVT Quản trị',
  VP_SCIENCE: 'PVT Khoa học',
  VP_TRAINING: 'PVT Đào tạo - Phát triển',
  DEPT_HEAD: 'Trưởng đơn vị',
  EDITOR: 'Biên tập viên',
  STAFF: 'Nhân viên',
  ADVISORY_BOARD: 'HĐ Khoa học & Đào tạo',
};
const roleName = (code) => ROLE_LABELS[code] || code;
const deptName = (code) =>
  code === 'BOARD'
    ? 'Ban lãnh đạo'
    : NODES.find((n) => n.dept === code)?.label.replace('↳ ', '') || code;
const STATUS = {
  active: ['Hoạt động', 'bg-emerald-100 text-emerald-800'],
  locked: ['Đã khóa', 'bg-red-100 text-red-700'],
  pending: ['Chờ duyệt', 'bg-amber-100 text-amber-800'],
};

const VP_BLOCK = { VP_ADMIN: 'Quản trị', VP_SCIENCE: 'Khoa học', VP_TRAINING: 'Đào tạo' };

// Theo đúng postWorkflowService.js và canTrash ở server
function logicOf(u) {
  const isDirector = u.roleCode === 'DIRECTOR';
  const block = VP_BLOCK[u.roleCode];
  return [
    ['Xuất bản bài viết', isDirector],
    ['Duyệt cấp Phó Viện trưởng', isDirector || Boolean(block), block && `khối ${block}`],
    ['Từ chối, hẹn lịch đăng', isDirector || Boolean(block), block && `khối ${block}`],
    ['Lưu trữ bài viết', isDirector],
    ['Xóa vĩnh viễn', isDirector],
    ['Đưa vào thùng rác', true, isDirector ? 'mọi bài' : 'bài nháp/bị từ chối trong phạm vi'],
  ];
}

const EMPTY_CREATE = {
  fullName: '',
  email: '',
  password: '',
  roleCode: 'STAFF',
  departmentCode: 'DEPT_HR_ADMIN',
  avatar: '',
};

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState(EMPTY_CREATE);
  const [submitting, setSubmitting] = useState(false);

  const [editingUser, setEditingUser] = useState(null);
  const [activeNode, setActiveNode] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [roles, setRoles] = useState([]);

  const [keyword, setKeyword] = useState('');
  const shown = users.filter(
    (u) =>
      (!activeNode || inNode(u, activeNode)) &&
      `${u.fullName} ${u.email}`.toLowerCase().includes(keyword.trim().toLowerCase())
  );
  const outside = users.filter((u) => !NODES.some((n) => inNode(u, n))).length;
  const viewingRole = roles.find((r) => r.roleCode === viewing?.roleCode);

  const nodeButton = (n) => {
    const active = activeNode?.label === n.label;
    return (
      <button
        key={n.label}
        type="button"
        onClick={() => setActiveNode(active ? null : n)}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-sm ${
          active ? 'bg-blue-700 text-white font-semibold' : 'text-slate-700 hover:bg-slate-100'
        }`}
      >
        <span>{n.label}</span>
        <span className={`text-xs ${active ? 'text-blue-100' : 'text-slate-400'}`}>
          {users.filter((u) => inNode(u, n)).length}
        </span>
      </button>
    );
  };

  const openCreate = () => {
    if (activeNode) {
      setCreateForm((p) => ({
        ...p,
        departmentCode: activeNode.dept,
        roleCode: activeNode.role || 'STAFF',
      }));
    }
    setShowCreate(true);
  };

  const authFetch = async (path, options = {}) => {
    const token = getStoredToken();
    const res = await fetch(`${API_BASE}${path}`, {
      credentials: 'include',
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
    return data;
  };

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await authFetch('/users?limit=500');
      setUsers(data?.data || []);
    } catch (err) {
      setError(err?.message || 'Không tải được danh sách tài khoản.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
    authFetch('/org/roles')
      .catch(() => authFetch('/roles'))
      .then((res) => setRoles(res?.data || []))
      .catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      const payload = {
        fullName: createForm.fullName.trim(),
        email: createForm.email.trim(),
        password: createForm.password,
        roleCode: createForm.roleCode,
        departmentCode: createForm.departmentCode.trim().toUpperCase(),
      };
      if (createForm.avatar.trim()) payload.avatar = createForm.avatar.trim();

      await authFetch('/users', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setNotice(`Đã tạo tài khoản ${payload.email}.`);
      setCreateForm(EMPTY_CREATE);
      setShowCreate(false);
      await loadUsers();
    } catch (err) {
      setError(err?.message || 'Tạo tài khoản thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      await authFetch(`/users/${editingUser._id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: editingUser.fullName.trim(),
          roleCode: editingUser.roleCode,
          departmentCode: editingUser.departmentCode.trim().toUpperCase(),
          status: editingUser.status,
        }),
      });
      setNotice(`Đã cập nhật ${editingUser.email}.`);
      setEditingUser(null);
      await loadUsers();
    } catch (err) {
      setError(err?.message || 'Cập nhật thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleLock = async (u) => {
    setError('');
    setNotice('');
    try {
      if (u.status === 'active') {
        await authFetch(`/users/${u._id}`, { method: 'DELETE' });
        setNotice(`Đã khóa tài khoản ${u.email}.`);
      } else {
        await authFetch(`/users/${u._id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: 'active' }),
        });
        setNotice(`Đã mở khóa tài khoản ${u.email}.`);
      }
      await loadUsers();
    } catch (err) {
      setError(err?.message || 'Thao tác thất bại.');
    }
  };

  return (
    <AdminLayout title="Quản lý tài khoản & phân quyền RBAC">
      {notice && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          {notice}
        </div>
      )}
      {error && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-[280px_minmax(0,1fr)] gap-4 items-start">
      <aside className="bg-white rounded-2xl border border-slate-200 p-3 space-y-1">
        <button
          type="button"
          onClick={() => setActiveNode(null)}
          className={`w-full px-3 py-2 rounded-lg text-left text-sm font-bold ${
            activeNode ? 'text-slate-800 hover:bg-slate-100' : 'bg-blue-700 text-white'
          }`}
        >
          Tất cả tài khoản ({users.length})
        </button>
        <div className="border-t border-slate-100 pt-1">{TOP.map(nodeButton)}</div>
        {BRANCHES.map((br) => (
          <div key={br.head.label} className="border-t border-slate-100 pt-1">
            {nodeButton(br.head)}
            <div className="ml-4 border-l-2 border-blue-100 pl-1">{br.units.map(nodeButton)}</div>
          </div>
        ))}
        {outside > 0 && (
          <div className="text-xs text-amber-700 bg-amber-50 rounded-lg p-2">
            {outside} tài khoản có mã đơn vị ngoài sơ đồ. Bấm Sửa để gán lại.
          </div>
        )}
      </aside>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-semibold text-slate-700">
            {activeNode ? activeNode.label : 'Tất cả tài khoản'} ({shown.length})
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm tên hoặc email..."
              className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
            />
            <button
              type="button"
              onClick={loadUsers}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-lg"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Tải lại
            </button>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-blue-800 hover:bg-blue-700 text-white px-3.5 py-2 rounded-lg"
            >
              <UserPlus className="w-4 h-4" />
              Tạo tài khoản
            </button>
          </div>
        </div>

        {loading && <div className="p-6 text-sm text-slate-500">Đang tải dữ liệu...</div>}

        {!loading && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-5 py-3">Tài khoản</th>
                  <th className="px-5 py-3">Vai trò / Đơn vị</th>
                  <th className="px-5 py-3">Trạng thái</th>
                  <th className="px-5 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 shrink-0 rounded-full bg-blue-100 text-blue-800 font-bold flex items-center justify-center">
                          {(u.fullName || '?').trim().split(/\s+/).pop().charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900">{u.fullName}</div>
                          <div className="text-xs text-slate-500">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="font-medium text-blue-800">{roleName(u.roleCode)}</div>
                      <div className="text-xs text-slate-500">{deptName(u.departmentCode)}</div>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-block whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS[u.status]?.[1]}`}
                      >
                        {STATUS[u.status]?.[0] || u.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap space-x-1">
                      <button
                        type="button"
                        onClick={() => setViewing(u)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                      >
                        Quyền
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingUser({ ...u })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-700 hover:bg-blue-50"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleLock(u)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        title={u.status === 'active' ? 'Khóa tài khoản' : 'Mở khóa'}
                      >
                        {u.status === 'active' ? (
                          <>
                            <Lock className="w-3.5 h-3.5 text-red-600" />
                            Khóa
                          </>
                        ) : (
                          <>
                            <Unlock className="w-3.5 h-3.5 text-emerald-700" />
                            Mở
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-slate-500">
                      Không có tài khoản phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      </div>

      {viewing && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6 space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <div>
                <h2 className="font-bold text-slate-900">{viewing.fullName}</h2>
                <div className="text-xs text-slate-500">
                  {roleName(viewing.roleCode)} • {deptName(viewing.departmentCode)}
                </div>
              </div>
              <button type="button" onClick={() => setViewing(null)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            {viewing.status !== 'active' && (
              <div className="text-red-600 font-semibold">Đang khóa: không đăng nhập được.</div>
            )}
            <ul className="divide-y divide-slate-100">
              {logicOf(viewing).map(([label, ok, note]) => (
                <li key={label} className="py-2 flex justify-between gap-3">
                  <span>{label}</span>
                  <span className={ok ? 'text-emerald-700 text-right' : 'text-slate-400'}>
                    {ok ? `✓ ${note || ''}` : '✗'}
                  </span>
                </li>
              ))}
            </ul>
            <div className="text-xs text-slate-600">
              <strong>Quyền trong database:</strong>{' '}
              {viewingRole ? viewingRole.permissions.join(', ') : 'chưa tải được'}
              {viewingRole && <div>Phạm vi dữ liệu: {viewingRole.dataScope}</div>}
            </div>
          </div>
        </div>
      )}

      {/* Modal tạo tài khoản */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 space-y-3 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-bold text-slate-900">Tạo tài khoản nội bộ</h2>
              <button type="button" onClick={() => setShowCreate(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              required
              minLength={2}
              type="text"
              value={createForm.fullName}
              onChange={(e) => setCreateForm((p) => ({ ...p, fullName: e.target.value }))}
              placeholder="Họ và tên *"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <input
              required
              type="email"
              value={createForm.email}
              onChange={(e) => setCreateForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="Email *"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
            />
            <input
              required
              minLength={8}
              type="password"
              value={createForm.password}
              onChange={(e) => setCreateForm((p) => ({ ...p, password: e.target.value }))}
              placeholder="Mật khẩu (tối thiểu 8 ký tự) *"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={createForm.roleCode}
                onChange={(e) => setCreateForm((p) => ({ ...p, roleCode: e.target.value }))}
                className="px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {roleName(r)}
                  </option>
                ))}
              </select>

              <select
                value={createForm.departmentCode}
                onChange={(e) => setCreateForm((p) => ({ ...p, departmentCode: e.target.value }))}
                className="px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
              >
                {[...new Set([...DEPT_OPTIONS, createForm.departmentCode])].map((d) => (
                  <option key={d} value={d}>
                    {deptName(d)}
                  </option>
                ))}
              </select>
            </div>

            <input
              type="url"
              value={createForm.avatar}
              onChange={(e) => setCreateForm((p) => ({ ...p, avatar: e.target.value }))}
              placeholder="URL ảnh đại diện (tùy chọn)"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-xl bg-blue-800 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-60"
              >
                {submitting ? 'Đang tạo...' : 'Tạo mới'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal sửa tài khoản */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleUpdate}
            className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 space-y-3 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-bold text-slate-900">Sửa: {editingUser.email}</h2>
              <button type="button" onClick={() => setEditingUser(null)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              required
              minLength={2}
              type="text"
              value={editingUser.fullName}
              onChange={(e) => setEditingUser((p) => ({ ...p, fullName: e.target.value }))}
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={editingUser.roleCode}
                onChange={(e) => setEditingUser((p) => ({ ...p, roleCode: e.target.value }))}
                className="px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {roleName(r)}
                  </option>
                ))}
              </select>

              <select
                value={editingUser.departmentCode}
                onChange={(e) => setEditingUser((p) => ({ ...p, departmentCode: e.target.value }))}
                className="px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
              >
                {[...new Set([...DEPT_OPTIONS, editingUser.departmentCode])].map((d) => (
                  <option key={d} value={d}>
                    {deptName(d)}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={editingUser.status}
              onChange={(e) => setEditingUser((p) => ({ ...p, status: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
            >
              <option value="active">Hoạt động</option>
              <option value="locked">Đã khóa</option>
              <option value="pending">Chờ duyệt</option>
            </select>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-xl bg-blue-800 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-60"
              >
                {submitting ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}