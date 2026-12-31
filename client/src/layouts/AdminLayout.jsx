import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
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
  Plus,
} from 'lucide-react';
import { clearAuthSession, getStoredToken, getStoredUser } from '../store/authStore';
import { usePostTypes } from '../hooks/usePostTypes';
import { notify } from '../utils/notify';

const API_BASE = import.meta.env.VITE_API_BASE_URL;
const COLLAPSE_STORAGE_KEY = 'iferd_admin_sidebar_collapsed';

const NAV_GROUPS = [
  { title: '', items: [['/admin', 'Bảng tin', LayoutDashboard]] },
  { title: 'Nội dung', items: [
    ['/admin/posts', 'Bài viết', FileText],
    ['/admin/pages', 'Trang', FileCode2],
    ['/admin/media', 'Thư viện', Image],
    ['/admin/categories', 'Danh mục', FolderTree],
    ['/admin/taxonomies', 'Thẻ & phân loại', Tag],
    ['/admin/blocks', 'Khối dùng lại', Blocks],
    ['/admin/post-types', 'Loại nội dung', Layers],
  ] },
  { title: 'Giao diện', items: [
    ['/admin/appearance', 'Tùy biến & Slide', Palette],
    ['/admin/menus', 'Menu', Menu],
  ] },
  { title: 'Hệ thống', items: [
    ['/admin/users', 'Người dùng', Users],
    ['/admin/audit-logs', 'Nhật ký', ShieldCheck],
    ['/admin/tools', 'Công cụ', Wrench],
    ['/admin/profile', 'Hồ sơ', UserCog],
  ] },
];

const ROLE_LABELS = {
  DIRECTOR: 'Viện trưởng',
  FOUNDING_COUNCIL: 'Hội đồng Sáng lập',
  VP_ADMIN: 'PVT Quản trị',
  VP_SCIENCE: 'PVT Khoa học',
  VP_TRAINING: 'PVT Đào tạo',
  DEPT_HEAD: 'Trưởng đơn vị',
  EDITOR: 'Biên tập viên',
  STAFF: 'Nhân viên',
  ADVISORY_BOARD: 'HĐ Khoa học',
};

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400';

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

  const { pathname, search } = useLocation();
  const currentType = new URLSearchParams(search).get('postType');

  return (
    <>
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden" onClick={onCloseMobile} />
      )}
      <aside
        className={cn(
          'fixed bottom-0 left-0 top-0 z-50 flex w-64 shrink-0 flex-col bg-slate-900 text-slate-300 transition-all lg:sticky lg:top-12 lg:z-20 lg:h-[calc(100dvh-3rem)] lg:translate-x-0',
          isMobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full invisible lg:visible',
          isCollapsed ? 'lg:w-16' : 'lg:w-56'
        )}
      >
        <button
          type="button"
          onClick={onCloseMobile}
          className={cn('m-2 self-end rounded-md p-2 hover:bg-white/10 lg:hidden', FOCUS)}
          aria-label="Đóng menu"
        >
          <X size={20} />
        </button>

        <nav aria-label="Menu quản trị" className="flex-1 overflow-y-auto overscroll-contain pb-3 lg:pt-2">
          {NAV_GROUPS.map((group) => (
            <div key={group.title || 'home'} className="mb-2">
              {group.title && (
                <div
                  className={cn(
                    'px-4 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500',
                    isCollapsed && 'lg:mx-3 lg:mb-2 lg:border-t lg:border-white/10 lg:p-0 lg:text-[0px]'
                  )}
                >
                  {group.title}
                </div>
              )}
              {group.items.map(([to, label, Icon]) => (
                <div key={to}>
                  <NavLink
                    to={to}
                    end={to === '/admin'}
                    onClick={onCloseMobile}
                    title={isCollapsed ? label : undefined}
                    aria-label={label}
                    className={({ isActive }) =>
                      cn(
                        'flex min-h-10 items-center gap-3 border-l-4 pl-3 pr-3 text-sm transition',
                        FOCUS,
                        isCollapsed && 'lg:justify-center lg:gap-0',
                        isActive
                          ? 'border-sky-400 bg-blue-700 font-semibold text-white'
                          : 'border-transparent hover:bg-slate-800 hover:text-sky-300'
                      )
                    }
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                    <span className={cn('truncate', isCollapsed && 'lg:hidden')}>{label}</span>
                  </NavLink>

                  {to === '/admin/posts' && pathname.startsWith(to) && postTypes.length > 0 && (
                    <div className={cn('bg-slate-950/60 py-1', isCollapsed && 'lg:hidden')}>
                      {[{ slug: null, label: 'Tất cả bài viết' }, ...postTypes].map((pt) => (
                        <Link
                          key={pt.slug || 'all'}
                          to={pt.slug ? `${to}?postType=${encodeURIComponent(pt.slug)}` : to}
                          onClick={onCloseMobile}
                          aria-current={currentType === pt.slug ? 'page' : undefined}
                          className={cn(
                            'block truncate py-1.5 pl-11 pr-3 text-[13px] hover:text-sky-300',
                            FOCUS,
                            currentType === pt.slug ? 'font-semibold text-white' : 'text-slate-400'
                          )}
                        >
                          {pt.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-2">
          <button
            type="button"
            onClick={onLogout}
            className={cn('flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-red-300 hover:bg-red-500/15 lg:hidden', FOCUS)}
          >
            <LogOut size={18} /> Đăng xuất
          </button>
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
            className={cn('hidden w-full items-center justify-center gap-2 rounded-md py-2 text-xs text-slate-400 hover:bg-white/10 hover:text-white lg:flex', FOCUS)}
          >
            {isCollapsed ? <ChevronRight size={18} /> : <><ChevronLeft size={18} /> Thu gọn menu</>}
          </button>
        </div>
      </aside>
    </>
  );
}

function AdminHeader({ user, onMobileMenuClick, onLogout }) {
  const name = user?.fullName || user?.email || 'Quản trị viên';
  const item = cn('flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm hover:bg-white/10 hover:text-sky-300', FOCUS);
  return (
    <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center gap-1 bg-slate-950 px-2 text-slate-200 sm:px-3">
      <button type="button" onClick={onMobileMenuClick} className={cn(item, 'lg:hidden')} aria-label="Mở menu">
        <Menu size={20} />
      </button>
      <Link to="/admin" className={cn(item, 'font-bold text-white')}>
        <span className="flex h-6 w-6 items-center justify-center rounded bg-blue-600 text-[10px]">IF</span>
        <span className="hidden sm:inline">IFERD</span>
      </Link>
      <Link to="/" className={item} aria-label="Xem trang chủ">
        <ExternalLink size={16} />
        <span className="hidden md:inline">Xem trang</span>
      </Link>
      <Link to="/admin/posts/new" className={item} aria-label="Viết bài mới">
        <Plus size={16} />
        <span className="hidden sm:inline">Bài mới</span>
      </Link>

      <div className="flex-1" />

      <Link to="/admin/profile" className={item} title="Hồ sơ cá nhân">
        <span className="hidden text-right leading-tight sm:block">
          <span className="block text-xs font-semibold">{name}</span>
          <span className="block text-[11px] text-slate-400">{ROLE_LABELS[user?.roleCode] || user?.roleCode}</span>
        </span>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
          {name.trim().split(/\s+/).pop().charAt(0).toUpperCase()}
        </span>
      </Link>
      <button type="button" onClick={onLogout} className={cn(item, 'hidden lg:flex')} aria-label="Đăng xuất" title="Đăng xuất">
        <LogOut size={16} />
      </button>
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
      notify.info('Đã đăng xuất.', 'auth-logout');
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <AdminHeader user={user} onMobileMenuClick={() => setIsMobileOpen(true)} onLogout={handleLogout} />

      <div className="flex flex-1">
        <AdminSidebar
          isMobileOpen={isMobileOpen}
          onCloseMobile={() => setIsMobileOpen(false)}
          isCollapsed={isCollapsed}
          onToggleCollapse={handleToggleCollapse}
          postTypes={postTypes}
          onLogout={handleLogout}
        />

        <main className="min-w-0 flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-[1400px]">
            <h1 className="mb-4 text-xl font-semibold text-slate-900 sm:text-2xl">{title}</h1>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
