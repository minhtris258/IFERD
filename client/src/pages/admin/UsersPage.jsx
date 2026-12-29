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

const DEPT_OPTIONS = [
  'VP_ADMIN',
  'DEPT_HR_ADMIN',
  'DEPT_FINANCE',
  'DEPT_EDU_RESEARCH',
  'DEPT_TRAINING',
  'DEPT_DIGITAL_ARCHIVE',
];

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
      const data = await authFetch('/users');
      setUsers(data?.data || []);
    } catch (err) {
      setError(err?.message || 'Không tải được danh sách tài khoản.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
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

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="text-sm font-semibold text-slate-700">
            Tài khoản nội bộ ({users.length})
          </div>
          <div className="flex items-center gap-2">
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
              onClick={() => setShowCreate(true)}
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
                  <th className="px-5 py-3">Họ tên</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Vai trò</th>
                  <th className="px-5 py-3">Đơn vị</th>
                  <th className="px-5 py-3">Trạng thái</th>
                  <th className="px-5 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-medium text-slate-900">{u.fullName}</td>
                    <td className="px-5 py-3 text-slate-600">{u.email}</td>
                    <td className="px-5 py-3 font-semibold text-blue-700">{u.roleCode}</td>
                    <td className="px-5 py-3 text-slate-600">{u.departmentCode}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          u.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right space-x-1">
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
                {users.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                      Chưa có tài khoản nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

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
                    {r}
                  </option>
                ))}
              </select>

              <select
                value={createForm.departmentCode}
                onChange={(e) => setCreateForm((p) => ({ ...p, departmentCode: e.target.value }))}
                className="px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
              >
                {DEPT_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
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
                    {r}
                  </option>
                ))}
              </select>

              <select
                value={editingUser.departmentCode}
                onChange={(e) => setEditingUser((p) => ({ ...p, departmentCode: e.target.value }))}
                className="px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
              >
                {DEPT_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={editingUser.status}
              onChange={(e) => setEditingUser((p) => ({ ...p, status: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
            >
              <option value="active">active</option>
              <option value="locked">locked</option>
              <option value="pending">pending</option>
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