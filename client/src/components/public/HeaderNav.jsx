import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  ChevronDown,
  ChevronRight,
  Search,
  Menu,
  X,
  LogIn,
  UserPlus,
} from 'lucide-react';

const NAV_GROUPS = [
  {
    label: 'Giới Thiệu',
    items: [
      { text: 'Lịch sử hình thành & phát triển', href: '#about' },
      { text: 'Sứ mệnh – Tầm nhìn – Giá trị cốt lõi', href: '#about' },
      { text: 'Chức năng & Nhiệm vụ', href: '#services' },
      { text: 'Cơ cấu tổ chức', href: '#units' },
      { text: 'Các nhà khoa học', href: '#about' },
    ],
  },
  {
    label: 'Tin Tức',
    items: [
      { text: 'Chương Trình ', href: '#about' },
      { text: 'Hội Thảo & Toạ Đàm', href: '#about' },
      { text: 'Nghiên Cứu', href: '#services' },
      { text: 'Thông Báo', href: '#units' },
      { text: 'Tin Tức & Sự Kiện', href: '#about' },
    ],
  },
  {
    label: 'Khoa Học – Công Nghệ',
    items: [
      { text: 'Chương trình – Đề tài – Đề án', href: '#news' },
      { text: 'Nghiên cứu giáo dục', href: '#about' },
      { text: 'Nghiên cứu ứng dụng', href: '#about' },
      { text: 'Giải thưởng khoa học', href: '#news' },
      { text: 'Công bố khoa học', href: '#news' },
    ],
  },
  {
    label: 'Giáo Dục & Đào Tạo',
    items: [
      { text: 'Trung tâm Đào tạo & tư vấn du học', href: '#training' },
      { text: 'Trung tâm Giáo dục nghề nghiệp', href: '#training' },
      { text: 'Trường mầm non', href: '#units' },
      { text: 'Trung tâm Số hoá dữ liệu', href: '#units' },
      { text: 'Trung tâm hợp tác phát triển hoà nhập', href: '#units' },
    ],
  },
  {
    label: 'Thư Viện Số',
    items: [
      { text: 'Học liệu', href: '#lms' },
      { text: 'Tài liệu', href: '#lms' },
      { text: 'Nghiên cứu khoa học', href: '#news' },
      { text: 'Cơ sở dữ liệu điện tử', href: '#lms' },
      { text: 'Tạp chí điện tử', href: '#lms' },
    ],
  },
];

function isInternalRoute(url = '') {
  return url.startsWith('/') && !url.startsWith('//');
}

function NavLinkItem({ url, target, className, children, onClick }) {
  if (isInternalRoute(url)) {
    return (
      <Link to={url} className={className} onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={url}
      target={target || '_self'}
      rel={target === '_blank' ? 'noopener noreferrer' : undefined}
      className={className}
      onClick={onClick}
    >
      {children}
    </a>
  );
}

function buildMenuTree(items = []) {
  const active = items.filter((m) => m.isActive !== false);
  const byParent = new Map();

  for (const it of active) {
    const key = it.parentId || '__root__';
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key).push(it);
  }
  for (const list of byParent.values()) {
    list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }

  const attach = (parentKey) =>
    (byParent.get(parentKey) || []).map((node) => ({
      ...node,
      children: attach(node.id),
    }));

  return attach('__root__');
}

function DesktopSubMenu({ items, level = 0 }) {
  return (
    <div
      className={`w-72 bg-white text-slate-700 shadow-xl rounded-b-lg border border-slate-100 py-2 z-50 ${
        level === 0
          ? 'absolute left-0 top-full opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-200'
          : 'hidden group-hover/sub:block absolute left-full top-0 rounded-lg'
      }`}
    >
      {items.map((item) => {
        const hasKids = item.children?.length > 0;
        return (
          <div key={item.id} className="relative group/sub">
            <NavLinkItem
              url={item.url}
              target={item.target}
              className="flex items-center justify-between px-4 py-2 hover:bg-blue-50 hover:text-blue-700"
            >
              <span className="truncate">{item.label}</span>
              {hasKids && <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-2" />}
            </NavLinkItem>
            {hasKids && <DesktopSubMenu items={item.children} level={level + 1} />}
          </div>
        );
      })}
    </div>
  );
}

function MobileMenuTree({ items, depth = 0, onClose }) {
  return (
    <div className={depth > 0 ? 'pl-3 border-l border-white/15 space-y-1' : 'space-y-1'}>
      {items.map((item) => (
        <div key={item.id}>
          <NavLinkItem
            url={item.url}
            target={item.target}
            onClick={onClose}
            className="block py-1.5 text-slate-200 hover:text-amber-300"
          >
            {item.label}
          </NavLinkItem>
          {item.children?.length > 0 && (
            <MobileMenuTree items={item.children} depth={depth + 1} onClose={onClose} />
          )}
        </div>
      ))}
    </div>
  );
}

export default function HeaderNav({
  siteSetting,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onOpenRegister,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const customTree = useMemo(
    () => buildMenuTree(siteSetting?.headerMenu || []),
    [siteSetting?.headerMenu]
  );
  const useCustomMenu = customTree.length > 0;

  const logoUrl = siteSetting?.logo?.url || '';
  const siteName = siteSetting?.siteName || 'IFERD';
  const siteFullName = siteSetting?.siteFullName || 'Viện Nghiên cứu & Phát triển Giáo dục';

  return (
    <header className="bg-white shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={siteName}
              className="h-10 w-auto max-w-[140px] object-contain"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-blue-700 text-white font-bold flex items-center justify-center text-sm">
              IF
            </div>
          )}
          <div className="leading-tight">
            <div className="font-extrabold text-slate-900 text-lg tracking-wide">{siteName}</div>
            <div className="text-[11px] text-slate-500 hidden sm:block">
              {siteFullName}
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <form
            onSubmit={onSearchSubmit}
            className="hidden md:flex items-center bg-slate-100 rounded-full px-3 py-1.5 border border-slate-200"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm kiếm bài viết, khóa học..."
              className="bg-transparent text-sm outline-none w-48 lg:w-64"
            />
            <button type="submit" className="text-blue-700 pl-2" aria-label="Tìm kiếm">
              <Search className="w-4 h-4" />
            </button>
          </form>

          <button
            type="button"
            onClick={onOpenRegister}
            className="hidden sm:inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-semibold text-sm px-4 py-2 rounded-full transition"
          >
            <UserPlus className="w-4 h-4" />
            Đăng ký tư vấn
          </button>

          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 border border-blue-700 text-blue-700 hover:bg-blue-700 hover:text-white font-semibold text-sm px-4 py-2 rounded-full transition"
          >
            <LogIn className="w-4 h-4" />
            Đăng nhập
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
            aria-label="Mở menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <nav className="hidden lg:block bg-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 flex items-center text-base font-medium gap-2">
          <a href="#" className="px-4 py-3 hover:bg-blue-700 transition inline-flex items-center gap-1.5">
            <Home className="w-4 h-4" />
            Trang Chủ
          </a>

          {useCustomMenu ? (
            customTree.map((node) => {
              const hasKids = node.children?.length > 0;
              return (
                <div key={node.id} className="relative group">
                  <NavLinkItem
                    url={node.url}
                    target={node.target}
                    className="px-4 py-3 hover:bg-blue-700 transition inline-flex items-center gap-1"
                  >
                    <span>{node.label}</span>
                    {hasKids && <ChevronDown className="w-3.5 h-3.5" />}
                  </NavLinkItem>
                  {hasKids && <DesktopSubMenu items={node.children} level={0} />}
                </div>
              );
            })
          ) : (
            <>
              {NAV_GROUPS.map((group) => (
                <div key={group.label} className="relative group">
                  <button
                    type="button"
                    className="px-4 py-3 hover:bg-blue-700 transition inline-flex items-center gap-1"
                  >
                    {group.label}
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  <div className="absolute left-0 top-full w-72 bg-white text-slate-700 shadow-xl rounded-b-lg opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-200 py-2 z-50">
                    {group.items.map((item) => (
                      <a
                        key={item.text}
                        href={item.href}
                        className="block px-4 py-2 hover:bg-blue-50 hover:text-blue-700"
                      >
                        {item.text}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
              <a href="#cooperation" className="px-4 py-3 hover:bg-blue-700 transition">
                Hợp Tác – Liên Kết
              </a>
            </>
          )}
        </div>
      </nav>

      {mobileOpen && (
        <div className="lg:hidden bg-slate-900 text-white px-4 py-3 space-y-2 text-sm">
          {useCustomMenu ? (
            <MobileMenuTree items={customTree} onClose={() => setMobileOpen(false)} />
          ) : (
            <>
              <a href="#about" onClick={() => setMobileOpen(false)} className="block py-1.5 border-b border-white/10">Giới Thiệu</a>
              <a href="#news" onClick={() => setMobileOpen(false)} className="block py-1.5 border-b border-white/10">Tin Tức</a>
              <a href="#services" onClick={() => setMobileOpen(false)} className="block py-1.5 border-b border-white/10">Khoa Học – Công Nghệ</a>
              <a href="#training" onClick={() => setMobileOpen(false)} className="block py-1.5 border-b border-white/10">Giáo Dục &amp; Đào Tạo</a>
              <a href="#lms" onClick={() => setMobileOpen(false)} className="block py-1.5 border-b border-white/10">Thư Viện Số &amp; LMS</a>
              <a href="#cooperation" onClick={() => setMobileOpen(false)} className="block py-1.5 border-b border-white/10">Hợp Tác – Liên Kết</a>
            </>
          )}
        </div>
      )}
    </header>
  );
}