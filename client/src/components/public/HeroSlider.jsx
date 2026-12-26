import { useState } from 'react';
import { GraduationCap, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

const SLIDES = [
  {
    title: 'VIỆN NGHIÊN CỨU VÀ PHÁT TRIỂN GIÁO DỤC',
    subtitle: 'Nghiên cứu – Giáo dục – Đổi mới – Kết nối',
  },
  {
    title: 'CHUYỂN ĐỔI SỐ & ĐÀO TẠO HỘI NHẬP',
    subtitle: 'Đồng hành cùng học viên, nhà nghiên cứu và doanh nghiệp phát triển bền vững',
  },
];

const STATS = [
  { value: '30+', label: 'Đối tác' },
  { value: '10+', label: 'Khóa học' },
  { value: '5+', label: 'Trung Tâm' },
];

export default function HeroSlider({ onOpenRegister }) {
  const [index, setIndex] = useState(0);
  const current = SLIDES[index];

  return (
    <section className="relative bg-gradient-to-r from-slate-900 via-blue-900 to-blue-700 text-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 py-16 md:py-24 relative z-10 grid md:grid-cols-2 gap-8 items-center">
        <div>
          <span className="inline-block bg-white/15 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-4">
            Viện Nghiên cứu và Phát triển Giáo dục (IFERD)
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight mb-4">{current.title}</h1>
          <p className="text-base md:text-lg text-blue-100 mb-8 max-w-xl">{current.subtitle}</p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onOpenRegister}
              className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold px-6 py-3 rounded-lg shadow transition"
            >
              ĐĂNG KÝ NGAY
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="#about"
              className="bg-white/10 hover:bg-white/20 border border-white/30 px-6 py-3 rounded-lg font-semibold transition"
            >
              Tìm Hiểu Thêm
            </a>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-10 pt-8 border-t border-white/15 max-w-md">
            {STATS.map((item) => (
              <div key={item.label}>
                <div className="text-2xl md:text-3xl font-extrabold text-amber-400">{item.value}</div>
                <div className="text-xs text-blue-100">{item.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="hidden md:flex justify-center">
          <div className="w-full max-w-md bg-white/10 border border-white/20 rounded-2xl p-6 shadow-2xl">
            <div className="h-56 rounded-xl bg-gradient-to-br from-blue-400/30 to-slate-900/60 flex flex-col items-center justify-center text-center p-6">
              <GraduationCap className="w-14 h-14 text-amber-300 mb-3" />
              <div className="font-bold text-lg">Hệ sinh thái Giáo dục &amp; Nghiên cứu</div>
              <p className="text-xs text-blue-100 mt-1">Slide {index + 1} / {SLIDES.length}</p>
            </div>
            <div className="flex justify-between items-center mt-4">
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-white/15 hover:bg-white/25 text-sm"
              >
                <ChevronLeft className="w-4 h-4" />
                Trước
              </button>
              <span className="text-xs text-blue-100">{index + 1} / {SLIDES.length}</span>
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev + 1) % SLIDES.length)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-white/15 hover:bg-white/25 text-sm"
              >
                Sau
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}