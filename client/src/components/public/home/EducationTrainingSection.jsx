import { useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowUpRight, BookOpen } from 'lucide-react';

const DEFAULT_ITEMS = [
  {
    id: 'research',
    title: 'Nghiên cứu khoa học',
    shortLabel: 'NGHIÊN CỨU KHOA HỌC',
    caption: 'Báo cáo đề tài, kỷ yếu hội thảo & công trình IFERD',
    description:
      'Tổng hợp công trình nghiên cứu ứng dụng, báo cáo chính sách giáo dục và chuyên khảo của Viện.',
    image:
      'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80',
    href: '#library-research',
  },
  {
    id: 'materials',
    title: 'Học liệu',
    shortLabel: 'HỌC LIỆU',
    caption: 'Giáo trình, bài giảng số & bộ câu hỏi ôn tập',
    description:
      'Kho học liệu mở phục vụ giảng dạy, bồi dưỡng nghiệp vụ và tự học trực tuyến.',
    image:
      'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1000&q=80',
    href: '#library-materials',
  },
  {
    id: 'journals',
    title: 'Tạp chí điện tử',
    shortLabel: 'TẠP CHÍ ĐIỆN TỬ',
    caption: 'Các số tạp chí khoa học & bản tin chuyên đề',
    description:
      'Cập nhật bài báo phản biện, chuyên đề đổi mới giáo dục và chuyển đổi số.',
    image:
      'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1000&q=80',
    href: '#library-journals',
  },
  {
    id: 'databases',
    title: 'Cơ sở dữ liệu điện tử',
    shortLabel: 'CƠ SỞ DỮ LIỆU ĐIỆN TỬ',
    caption: 'Hệ thống tra cứu chỉ mục, thống kê & toàn văn',
    description:
      'Kết nối nguồn dữ liệu học thuật, danh mục lưu trữ số và bộ chỉ số tham chiếu.',
    image:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
    href: '#library-databases',
  },
  {
    id: 'documents',
    title: 'Tài liệu',
    shortLabel: 'TÀI LIỆU',
    caption: 'Văn bản hướng dẫn, biểu mẫu & quy chuẩn chuyên môn',
    description:
      'Lưu trữ tài liệu tham khảo, quy chế hoạt động và biểu mẫu nghiệp vụ chuẩn hóa.',
    image:
      'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1000&q=80',
    href: '#library-documents',
  },
];

function LibraryHeader({ title, subtitle }) {
  return (
    <div className="text-center max-w-3xl mx-auto mb-9">
      <h2 className="text-2xl md:text-3xl font-extrabold uppercase tracking-wide text-[#0f3b68]">
        {title}
      </h2>
      {subtitle && (
        <p className="text-slate-500 italic text-sm md:text-base mt-1.5">
          {subtitle}
        </p>
      )}
    </div>
  );
}

function FeaturedShowcase({ items, activeIndex, onPrev, onNext, onSelectItem }) {
  const current = items[activeIndex] || items[0];

  return (
    <div className="lg:col-span-7 relative rounded-xl overflow-hidden bg-slate-900 min-h-[340px] sm:min-h-[420px] md:min-h-[468px] shadow-md group">
      {current?.image ? (
        <img
          src={current.image}
          alt={current.title}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#0f3b68] to-blue-700 flex items-center justify-center">
          <BookOpen className="w-16 h-16 text-white/60" />
        </div>
      )}

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent"
      />

      {/* Nút điều hướng trái / phải */}
      <button
        type="button"
        onClick={onPrev}
        aria-label="Mục thư viện trước"
        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-slate-800 shadow flex items-center justify-center transition cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={onNext}
        aria-label="Mục thư viện tiếp theo"
        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-slate-800 shadow flex items-center justify-center transition cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Thanh chú thích đáy giống ảnh mẫu */}
      <div className="relative z-10 h-full min-h-[340px] sm:min-h-[420px] md:min-h-[468px] flex flex-col justify-end">
        <div className="bg-emerald-700/95 backdrop-blur-sm px-5 py-3.5 text-white flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-sm sm:text-base font-bold truncate">
              {current.title} — {current.caption}
            </div>
            <p className="text-xs text-emerald-50/90 line-clamp-1 mt-0.5">
              {current.description}
            </p>
          </div>
          <a
            href={current.href || '#library'}
            className="shrink-0 inline-flex items-center gap-1 text-xs sm:text-sm font-semibold bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-md transition"
          >
            Xem
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* Chấm chuyển nhanh 5 mục */}
        <div className="bg-slate-950/80 px-5 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {items.map((item, idx) => (
              <button
                key={item.id || item.title}
                type="button"
                onClick={() => onSelectItem(idx)}
                aria-label={item.title}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === activeIndex ? 'w-6 bg-amber-400' : 'w-2 bg-white/35 hover:bg-white/65'
                }`}
              />
            ))}
          </div>
          <span className="text-[11px] text-slate-300">
            {activeIndex + 1} / {items.length}
          </span>
        </div>
      </div>
    </div>
  );
}

function SideTile({ item, isActive, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative w-full h-24 sm:h-[108px] rounded-lg overflow-hidden text-center flex items-center justify-center px-4 transition cursor-pointer ${
        isActive ? 'ring-2 ring-amber-400 shadow-md' : 'shadow-sm hover:shadow-md'
      }`}
    >
      {item.image && (
        <img
          src={item.image}
          alt={item.title}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      )}
      <div
        aria-hidden="true"
        className={`absolute inset-0 transition-colors ${
          isActive
            ? 'bg-[#0f3b68]/80'
            : 'bg-slate-900/60 group-hover:bg-[#0f3b68]/70'
        }`}
      />
      <span className="relative z-10 text-white font-extrabold uppercase tracking-wider text-sm sm:text-base drop-shadow">
        {item.shortLabel || item.title}
      </span>
    </button>
  );
}

export default function DigitalLibrarySection({
  items = DEFAULT_ITEMS,
  title = 'Thư Viện Số',
  subtitle = 'Kho tri thức, học liệu, tạp chí điện tử và cơ sở dữ liệu của IFERD',
  onSelectCategory,
}) {
  const list = items.length ? items : DEFAULT_ITEMS;
  const [activeIndex, setActiveIndex] = useState(0);

  const safeIndex = activeIndex % list.length;
  const featured = list[safeIndex];
  const sideItems = list.filter((_, idx) => idx !== safeIndex).slice(0, 4);

  const handleSelect = (idx) => {
    const normalized = ((idx % list.length) + list.length) % list.length;
    setActiveIndex(normalized);
    if (typeof onSelectCategory === 'function') {
      onSelectCategory(list[normalized]);
    }
  };

  return (
    <section id="digital-library" className="py-14">
      <div className="max-w-7xl mx-auto px-4">
        <LibraryHeader title={title} subtitle={subtitle} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <FeaturedShowcase
            items={list}
            activeIndex={safeIndex}
            onPrev={() => handleSelect(safeIndex - 1)}
            onNext={() => handleSelect(safeIndex + 1)}
            onSelectItem={handleSelect}
          />

          <div className="lg:col-span-5 flex flex-col justify-between gap-3">
            {sideItems.map((item) => {
              const originalIndex = list.findIndex((x) => x.id === item.id || x.title === item.title);
              return (
                <SideTile
                  key={item.id || item.title}
                  item={item}
                  isActive={false}
                  onClick={() => handleSelect(originalIndex >= 0 ? originalIndex : 0)}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}