import { useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';

const DEFAULT_PROGRAMS = [
  {
    id: 'language-center',
    category: 'Trung tâm ngoại ngữ',
    title: 'Đào tạo ngoại ngữ học thuật, giao tiếp quốc tế & luyện thi chứng chỉ chuẩn đầu ra',
    image:
      'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80',
    href: '#training-language',
  },
  {
    id: 'study-abroad',
    category: 'Tư vấn du học',
    title: 'Tư vấn lộ trình du học, học bổng, hồ sơ nhập học & kết nối trường đối tác quốc tế',
    image:
      'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1000&q=80',
    href: '#training-abroad',
  },
  {
    id: 'digital-vocational',
    category: 'Dạy nghề số',
    title: 'Bồi dưỡng kỹ năng nghề số, số hóa dữ liệu, ứng dụng AI & vận hành hệ thống trực tuyến',
    image:
      'https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1000&q=80',
    href: '#training-vocational',
  },
  {
    id: 'language-corporate',
    category: 'Trung tâm ngoại ngữ',
    title: 'Chương trình ngoại ngữ chuyên ngành cho giảng viên, nghiên cứu viên & doanh nghiệp',
    image:
      'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1000&q=80',
    href: '#training-language-pro',
  },
  {
    id: 'abroad-orientation',
    category: 'Tư vấn du học',
    title: 'Hội thảo định hướng nghề nghiệp toàn cầu & hỗ trợ thích nghi văn hóa trước khởi hành',
    image:
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80',
    href: '#training-abroad-prep',
  },
  {
    id: 'digital-certification',
    category: 'Dạy nghề số',
    title: 'Đào tạo thực hành chuẩn hóa quy trình, quản trị hồ sơ số & sát hạch năng lực nghề',
    image:
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=80',
    href: '#training-vocational-cert',
  },
];

function SectionHeading({ title, subtitle }) {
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

function ProgramCard({ item, onOpenRegister }) {
  return (
    <article className="group bg-white border border-slate-200/90 rounded-md overflow-hidden shadow-[0_2px_8px_rgba(15,23,42,0.05)] hover:border-blue-300 hover:shadow-md transition-all duration-300 flex flex-col">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        {item.image && (
          <img
            src={item.image}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <span className="absolute top-3 left-3 bg-[#0f3b68]/90 text-white text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
          {item.category}
        </span>
      </div>

      <div className="p-4 bg-[#f8f9fb] border-t border-slate-100 flex-1 flex flex-col justify-between gap-3">
        <h3 className="text-sm md:text-[15px] font-semibold text-slate-800 leading-snug line-clamp-3 group-hover:text-[#0f3b68] transition-colors">
          {item.title}
        </h3>

        <div className="flex items-center justify-between pt-1">
          <a
            href={item.href || '#contact'}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0f3b68] hover:text-orange-600 transition-colors"
          >
            <span>Chi tiết</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>

          {typeof onOpenRegister === 'function' && (
            <button
              type="button"
              onClick={() => onOpenRegister(item)}
              className="text-xs font-bold text-orange-600 hover:text-orange-700 cursor-pointer"
            >
              Đăng ký tư vấn
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default function EducationTrainingSection({
  items = DEFAULT_PROGRAMS,
  title = 'Giáo Dục Đào Tạo',
  subtitle = 'Trung tâm ngoại ngữ • Tư vấn du học • Dạy nghề số',
  onOpenRegister,
}) {
  const [activeTab, setActiveTab] = useState('all');
  const [startIndex, setStartIndex] = useState(0);

  const categories = ['all', 'Trung tâm ngoại ngữ', 'Tư vấn du học', 'Dạy nghề số'];

  const filtered =
    activeTab === 'all'
      ? items
      : items.filter((item) => item.category === activeTab);

  const source = filtered.length ? filtered : DEFAULT_PROGRAMS;
  const visibleCount = Math.min(3, source.length);
  const safeStart = startIndex % source.length;

  const visibleItems = Array.from({ length: visibleCount }, (_, offset) => {
    return source[(safeStart + offset) % source.length];
  });

  const handlePrev = () => {
    setStartIndex((prev) => (prev - 1 + source.length) % source.length);
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev + 1) % source.length);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setStartIndex(0);
  };

  return (
    <section id="education-training" className="bg-white py-14">
      <div className="max-w-7xl mx-auto px-4">
        <SectionHeading title={title} subtitle={subtitle} />

        {/* Bộ lọc 3 mảng trọng tâm */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {categories.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => handleTabChange(tab)}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-[#0f3b68] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab === 'all' ? 'Tất cả' : tab}
              </button>
            );
          })}
        </div>

        <div className="relative">
          {source.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Chương trình trước"
                className="hidden sm:flex absolute -left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-700 hover:text-[#0f3b68] hover:border-blue-300 shadow items-center justify-center transition cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Chương trình tiếp theo"
                className="hidden sm:flex absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-700 hover:text-[#0f3b68] hover:border-blue-300 shadow items-center justify-center transition cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {visibleItems.map((item, idx) => (
              <ProgramCard
                key={`${item.id}-${idx}`}
                item={item}
                onOpenRegister={onOpenRegister}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}