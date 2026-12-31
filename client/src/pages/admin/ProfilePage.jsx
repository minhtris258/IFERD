import { useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminRequest } from '../../api/adminClient';
import { clearAuthSession } from '../../store/authStore';

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    adminRequest('/auth/me')
      .then((res) => setUser(res?.data || null))
      .catch(() => {});
  }, []);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await adminRequest('/auth/change-password', { method: 'POST', body: pw });
      setMessage('Đổi mật khẩu thành công. Đang đăng xuất...');
      setTimeout(() => {
        clearAuthSession();
        window.location.replace('/login');
      }, 1200);
    } catch (err) {
      setError(err.message || 'Đổi mật khẩu thất bại.');
    }
  };

  return (
    <AdminLayout title="Hồ sơ cá nhân & Đổi mật khẩu">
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

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2 text-sm shadow-sm">
          <h2 className="font-bold text-slate-900 mb-3">Thông tin tài khoản</h2>
          <div>
            <span className="text-slate-500">Họ tên:</span>{' '}
            <strong>{user?.fullName || '-'}</strong>
          </div>
          <div>
            <span className="text-slate-500">Email:</span> {user?.email || '-'}
          </div>
          <div>
            <span className="text-slate-500">Vai trò:</span> {user?.roleCode || '-'}
          </div>
          <div>
            <span className="text-slate-500">Đơn vị:</span> {user?.departmentCode || '-'}
          </div>
        </div>

        <form
          onSubmit={handleChangePassword}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-sm"
        >
          <h2 className="font-bold text-slate-900">Đổi mật khẩu</h2>
          <input
            required
            type="password"
            value={pw.currentPassword}
            onChange={(e) => setPw((p) => ({ ...p, currentPassword: e.target.value }))}
            placeholder="Mật khẩu hiện tại *"
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
          />
          <input
            required
            minLength={8}
            type="password"
            value={pw.newPassword}
            onChange={(e) => setPw((p) => ({ ...p, newPassword: e.target.value }))}
            placeholder="Mật khẩu mới (min 8, có chữ hoa & số) *"
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
          />
          <button
            type="submit"
            className="w-full bg-blue-800 hover:bg-blue-700 text-white py-2.5 rounded-xl text-sm font-semibold"
          >
            Cập nhật mật khẩu
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}