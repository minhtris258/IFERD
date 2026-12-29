import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  FileCode2,
  FolderTree,
  Palette,
  Users,
  ShieldCheck,
  LogOut,
  ExternalLink,
  Menu,
  Layers,
  Tag,
  Image,
  Blocks,
  Wrench,
  UserCog,
  ChevronLeft,
  ChevronRight,
  X,
  CircleUserRound,
} from 'lucide-react';
import { clearAuthSession, getStoredToken, getStoredUser } from '../store/authStore';
import { usePostTypes } from '../hooks/usePostTypes';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api';
const COLLAPSE_STORAGE_KEY = 'iferd_admin_sidebar_collapsed';

const NAV_ITEMS = [
  { to: '/admin', label: 'Tổng quan', icon: LayoutDashboard, end: true },
  { to: '/admin/posts', label: 'Bài viết & CMS', icon: FileText },
  { to: '/admin/pages', label: 'Trang (Pages)', icon: FileCode2 },
  { to: '/admin/post-types', label: 'Post Types', icon: Layers },
  { to: '/admin/categories', label: 'Danh mục', icon: FolderTree },
  { to: '/admin/taxonomies', label: 'Taxonomies & Tags', icon: Tag },
  { to: '/admin/media', label: 'Thư viện Media', icon: Image },
  { to: '/admin/blocks', label: 'Reusable Blocks', icon: Blocks },
  { to: '/admin/menus', label: 'Menu Header', icon: Menu },
  { to: '/admin/appearance', label: 'Giao diện & Slide', icon: Palette },
  { to: '/admin/users', label: 'Tài khoản & RBAC', icon: Users },
  { to: '/admin/audit-logs', label: 'Nhật ký kiểm toán', icon: ShieldCheck },
  { to: '/admin/tools', label: 'Công cụ (Backup)', icon: Wrench },
  { to: '/admin/profile', label: 'Hồ sơ cá nhân', icon: UserCog },
];

function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

function AdminSidebar({
  isMobileOpen,
  onCloseMobile,
  isCollapsed,
  onToggleCollapse,
  postTypes,
  onLogout,
}) {
  useEffect(() => {
    if (!isMobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isMobileOpen]);

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex h-dvh max-w-[82vw] flex-col bg-slate-900 text-slate-100 transition-all duration-300 lg:sticky lg:top-0 lg:h-screen lg:max-w-none lg:translate-x-0',
          isMobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full',
          isCollapsed ? 'lg:w-20' : 'w-64'
        )}
      >
        <div
          className={cn(
            'flex h-16 shrink-0 items-center border-b border-white/10 px-4',
            isCollapsed ? 'justify-center' : 'justify-between'
          )}
        >
          <div className={cn('flex items-center gap-2.5 min-w-0', isCollapsed && 'lg:hidden')}>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">
              IF
            </div>
            <div className="min-w-0 leading-tight">
              <div className="truncate text-sm font-bold">IFERD Admin</div>
              <div className="truncate text-[11px] text-slate-400">CMS &amp; Quản trị</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white lg:flex"
            title={isCollapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
            aria-label={isCollapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
          >
            {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Đóng menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto overscroll-contain p-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <div key={to}>
              <NavLink
                to={to}
                end={end}
                onClick={onCloseMobile}
                title={isCollapsed ? label : undefined}
                className={({ isActive }) =>
                  cn(
                    'flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition',
                    isCollapsed ? 'lg:justify-center' : 'gap-2.5',
                    isActive
                      ? 'bg-blue-700 text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className={cn('truncate', isCollapsed && 'lg:hidden')}>{label}</span>
              </NavLink>

              {to === '/admin/posts' && postTypes.length > 0 && (
                <div
                  className={cn(
                    'mt-1 ml-3 space-y-0.5 border-l border-white/15 pl-2.5',
                    isCollapsed && 'lg:hidden'
                  )}
                >
                  {postTypes.map((pt) => (
                    <NavLink
                      key={pt._id || pt.slug}
                      to={`/admin/posts?postType=${encodeURIComponent(pt.slug)}`}
                      onClick={onCloseMobile}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium transition',
                          isActive
                            ? 'bg-blue-600/80 text-white'
                            : 'text-slate-400 hover:bg-white/10 hover:text-white'
                        )
                      }
                    >
                      <Layers className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{pt.label}</span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="shrink-0 space-y-1.5 border-t border-white/10 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <Link
            to="/"
            onClick={onCloseMobile}
            title={isCollapsed ? 'Xem trang chủ' : undefined}
            className={cn(
              'flex items-center rounded-lg px-3 py-2 text-xs text-slate-300 transition hover:bg-white/10 hover:text-white',
              isCollapsed ? 'lg:justify-center' : 'justify-between gap-2'
            )}
          >
            <span className={cn('flex items-center min-w-0', isCollapsed ? 'lg:justify-center' : 'gap-2')}>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              <span className={cn('truncate', isCollapsed && 'lg:hidden')}>Xem trang chủ</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={onLogout}
            title={isCollapsed ? 'Đăng xuất' : undefined}
            className={cn(
              'flex w-full items-center rounded-lg px-3 py-2 text-xs text-red-300 transition hover:bg-red-500/15',
              isCollapsed ? 'lg:justify-center' : 'gap-2'
            )}
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            <span className={cn('truncate', isCollapsed && 'lg:hidden')}>Đăng xuất</span>
          </button>
        </div>
      </aside>
    </>
  );
}

function AdminHeader({ title, user, onMobileMenuClick, onLogout }) {
  return (
    <header className="sticky top-0 z-20 grid h-16 shrink-0 grid-cols-[40px_1fr_40px] items-center border-b border-slate-200 bg-white px-3 lg:flex lg:justify-between lg:px-6">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onMobileMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Mở menu"
        >
          <Menu size={20} />
        </button>
        <h1 className="hidden truncate text-lg font-bold text-slate-900 lg:block">{title}</h1>
      </div>

      <h1 className="truncate text-center text-base font-bold text-slate-900 lg:hidden">
        {title}
      </h1>

      <div className="lg:hidden" aria-hidden="true" />

      <div className="hidden items-center gap-3 lg:flex">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
          <ShieldCheck size={14} />
          {user?.roleCode || 'ADMIN'}
        </span>

        <div className="text-right leading-tight">
          <div className="text-sm font-semibold text-slate-800">
            {user?.fullName || user?.email || 'Quản trị viên'}
          </div>
          {user?.departmentCode && (
            <div className="text-[11px] text-slate-500">{user.departmentCode}</div>
          )}
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-white">
          <CircleUserRound size={22} strokeWidth={1.75} />
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-red-600"
          title="Đăng xuất"
        >
          <LogOut size={14} />
          <span>Đăng xuất</span>
        </button>
      </div>
    </header>
  );
}

export default function AdminLayout({ title, children }) {
  const navigate = useNavigate();
  const user = getStoredUser();
  const { postTypes } = usePostTypes();

  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      return localStorage.getItem(COLLAPSE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const handleToggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(COLLAPSE_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // bỏ qua nếu trình duyệt chặn storage
      }
      return next;
    });
  };

  const handleLogout = async () => {
    setIsMobileOpen(false);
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
    <div className="flex min-h-screen bg-slate-100">
      <AdminSidebar
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
        isCollapsed={isCollapsed}
        onToggleCollapse={handleToggleCollapse}
        postTypes={postTypes}
        onLogout={handleLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          title={title}
          user={user}
          onMobileMenuClick={() => setIsMobileOpen(true)}
          onLogout={handleLogout}
        />

        <main className="flex-1 overflow-auto p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
