import { useState } from 'react';
import {
  GraduationCap,
  ClipboardCheck,
  Trophy,
  BookOpen,
  Users,
  Newspaper,
  Heart,
  ChevronRight,
} from 'lucide-react';

const LANGUAGES = [
  {
    id: 'en',
    label: 'Tiếng Anh',
    sub: 'IELTS · TOEIC · Giao tiếp',
    badge: 'EN',
    href: '#training-english',
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQNfwUw848bi852H6CRp17qjci3Z9dHK6rx_bMNl4PtrQ&s=10',
  },
  {
    id: 'zh',
    label: 'Tiếng Trung',
    sub: 'HSK · Thương mại',
    badge: '中',
    href: '#training-chinese',
    image:
      'https://img.magnific.com/vector-cao-cap/bieu-tuong-co-vuong-trung-quoc-minh-hoa-vector-ky-thuat-so_1143296-4532.jpg',
  },
  {
    id: 'ko',
    label: 'Tiếng Hàn',
    sub: 'TOPIK · Giao tiếp',
    badge: '한',
    href: '#training-korean',
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Flag_of_South_Korea.svg/1280px-Flag_of_South_Korea.svg.png?utm_source=vi.wikipedia.org&utm_campaign=index&utm_content=thumbnail',
  },
  {
    id: 'ja',
    label: 'Tiếng Nhật',
    sub: 'JLPT · N5 – N1',
    badge: 'あ',
    href: '#training-japanese',
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9e/Flag_of_Japan.svg/1280px-Flag_of_Japan.svg.png?utm_source=vi.wikipedia.org&utm_campaign=index&utm_content=thumbnail',
  },
];

const FEATURE_CARDS = [
  {
    id: 'programs',
    title: 'Chương trình đào tạo',
    Icon: BookOpen,
    href: '#training-programs',
    image:
      'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'lecturers',
    title: 'Đội ngũ giảng viên',
    Icon: Users,
    href: '#training-lecturers',
    image:
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'news',
    title: 'Tin tức – Sự kiện',
    Icon: Newspaper,
    href: '#training-news',
    image:
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'reviews',
    title: 'Cảm nhận học viên',
    Icon: Heart,
    href: '#training-reviews',
    image:
      'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80',
  },
];

function LanguageCard({ lang }) {
  const [imgError, setImgError] = useState(false);

  return (
    <a
      href={lang.href}
      className="group flex items-center justify-between gap-3 rounded-2xl bg-white border border-slate-200 px-4 py-3.5 hover:border-[#0f3b68]/40 hover:shadow-sm transition"
    >
      <div className="flex items-center gap-3 min-w-0">
        {lang.image && !imgError ? (
          <img
            src={lang.image}
            alt={lang.label}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-10 h-10 rounded-xl object-cover ring-1 ring-slate-200 bg-slate-100 shrink-0"
          />
        ) : (
          <span className="w-10 h-10 rounded-xl bg-slate-100 text-[#0f3b68] group-hover:bg-[#0f3b68] group-hover:text-white flex items-center justify-center font-bold text-sm shrink-0 transition-colors">
            {lang.badge}
          </span>
        )}
        <div className="min-w-0">
          <div className="font-bold text-sm text-slate-900 truncate">{lang.label}</div>
          <div className="text-xs text-slate-500 truncate">{lang.sub}</div>
        </div>
      </div>
      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#0f3b68] group-hover:translate-x-0.5 transition shrink-0" />
    </a>
  );
}

export default function LanguageTrainingSection({ onOpenRegister, onOpenPlacementTest }) {
  return (
    <section
      id="training-language"
      className="py-16 bg-slate-50/70 border-y border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-[#0f3b68]">
            Đào Tạo Ngoại Ngữ
          </h2>
          <p className="text-sm text-slate-500">
            Chương trình giao tiếp, học thuật &amp; luyện thi chứng chỉ chuẩn quốc tế
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenRegister?.({ track: 'Đào tạo ngoại ngữ' })}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0f3b68] hover:bg-[#0c3056] text-white text-sm font-semibold px-5 py-2.5 shadow-sm transition cursor-pointer"
          >
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>Đăng ký học</span>
            <ChevronRight className="w-4 h-4 opacity-80 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() =>
              onOpenPlacementTest?.() ||
              onOpenRegister?.({ track: 'Kiểm tra trình độ ngoại ngữ' })
            }
            className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-slate-100 text-[#0f3b68] border border-slate-300/90 text-sm font-semibold px-5 py-2.5 transition cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4 shrink-0" />
            <span>Kiểm tra trình độ</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {LANGUAGES.map((lang) => (
            <LanguageCard key={lang.id} lang={lang} />
          ))}
        </div>

        <a
          href="#training-certificates"
          className="group flex items-center justify-between gap-4 rounded-2xl bg-white border border-slate-200 border-l-4 border-l-[#0f3b68] px-5 py-3.5 hover:shadow-sm transition"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-sky-50 text-[#0f3b68] flex items-center justify-center shrink-0">
              <Trophy className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <span className="font-bold text-sm text-slate-900">
                Luyện thi &amp; chứng chỉ ngoại ngữ
              </span>
              <span className="hidden sm:inline mx-2 text-slate-300">|</span>
              <span className="block sm:inline text-xs sm:text-sm text-slate-500">
                IELTS · TOEIC · HSK · JLPT · TOPIK
              </span>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0f3b68] shrink-0">
            <span className="hidden sm:inline">Xem lộ trình</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
          </span>
        </a>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURE_CARDS.map(({ id, title, Icon, href, image }) => (
            <a
              key={id}
              href={href}
              className="group rounded-2xl overflow-hidden bg-white border border-slate-200 hover:border-[#0f3b68]/40 hover:shadow-md transition flex flex-col"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                <img
                  src={image}
                  alt={title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="px-3.5 py-3 flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-slate-100 text-[#0f3b68] flex items-center justify-center shrink-0">
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs font-bold text-slate-800 group-hover:text-[#0f3b68] truncate transition-colors">
                  {title}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 ml-auto shrink-0" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}