import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  FolderTree,
  Palette,
  Users,
  ShieldCheck,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { clearAuthSession, getStoredToken, getStoredUser } from '../store/authStore';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api';

const NAV_ITEMS = [
  { to: '/admin', label: 'Tổng quan', icon: LayoutDashboard, end: true },
  { to: '/admin/posts', label: 'Bài viết & CMS', icon: FileText },
  { to: '/admin/categories', label: 'Danh mục', icon: FolderTree },
  { to: '/admin/appearance', label: 'Giao diện & Slide', icon: Palette },
  { to: '/admin/users', label: 'Tài khoản & RBAC', icon: Users },
  { to: '/admin/audit-logs', label: 'Nhật ký kiểm toán', icon: ShieldCheck },
];

export default function AdminLayout({ title, children }) {
  const navigate = useNavigate();
  const user = getStoredUser();

  const handleLogout = async () => {
    const token = getStoredToken();
    try {
      await fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
    } catch {
      // vẫn xóa phiên cục bộ nếu mạng lỗi
    } finally {
      clearAuthSession();
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <aside className="w-64 bg-slate-900 text-slate-100 hidden md:flex flex-col shrink-0">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-white/10">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
            IF
          </div>
          <div className="leading-tight">
            <div className="font-bold text-sm">IFERD Admin</div>
            <div className="text-[11px] text-slate-400">CMS &amp; Quản trị</div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          <Link
            to="/"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-white/10"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Xem trang chủ
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-red-300 hover:bg-red-500/15 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Đăng xuất
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
          <h1 className="text-lg font-bold text-slate-900 truncate">{title}</h1>
          <div className="text-right leading-tight">
            <div className="text-sm font-semibold text-slate-800">
              {user?.fullName || user?.email || 'Quản trị viên'}
            </div>
            <div className="text-xs text-blue-700 font-medium">
              {user?.roleCode || 'ADMIN'} {user?.departmentCode ? `• ${user.departmentCode}` : ''}
            </div>
          </div>
        </header>

        <main className="p-6 flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}