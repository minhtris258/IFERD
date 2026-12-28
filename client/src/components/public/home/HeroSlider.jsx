import { useEffect, useState } from 'react';
import { GraduationCap, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import hero1 from '../../../assets/hero-1.png';
import hero2 from '../../../assets/hero-2.png';

const SLIDES = [
  {
    title: 'VIỆN NGHIÊN CỨU & PHÁT TRIỂN GIÁO DỤC',
    subtitle: 'Nghiên cứu – Giáo dục – Đổi mới – Kết nối',
    image: hero1,
  },
  {
    title: 'CHUYỂN ĐỔI SỐ & ĐÀO TẠO HỘI NHẬP',
    subtitle: 'Nghiên cứu – Giáo dục – Đổi mới – Kết nối',
    image: hero2,
  },
];

const STATS = [
  { value: '30+', label: 'Đối tác' },
  { value: '10+', label: 'Khóa học' },
  { value: '5+', label: 'Trung Tâm' },
];

const AUTO_PLAY_MS = 5000;

export default function HeroSlider({ onOpenRegister }) {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const current = SLIDES[index];

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % SLIDES.length);
  };

  useEffect(() => {
    if (isPaused || SLIDES.length <= 1) return undefined;

    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, AUTO_PLAY_MS);

    return () => clearInterval(timer);
  }, [isPaused]);

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative bg-gradient-to-r from-slate-900 via-blue-900 to-blue-700 text-white overflow-hidden"
    >
      {/* Ảnh nền toàn section theo slide hiện tại */}
      {current?.image && (
        <img
          src={current.image}
          alt={current.title || 'IFERD'}
          className="absolute inset-0 w-full object-cover opacity-35 transition-opacity duration-500"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-blue-950/70 to-blue-900/50 pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-4 py-16 md:py-24 relative z-10 grid md:grid-cols-2 gap-8 items-center">
        <div className="relative overflow-hidden rounded-2xl bg-slate-900 text-white">
          {current?.image && (
            <img
              src={current.image}
              alt={current.title || 'IFERD'}
              className="absolute inset-0 h-full w-full object-cover z-0"
            />
          )}

          {/* Lớp phủ phía sau nội dung */}
          <div
            aria-hidden="true"
            className="absolute inset-0 z-0 pointer-events-none bg-gradient-to-r from-slate-950/90 via-blue-950/75 to-blue-900/35"
          />

          {/* Khối nội dung chính */}
          <div className="relative z-10 px-6 py-12 md:px-12 md:py-16 max-w-4xl h-full">
            <span className="inline-block bg-white/15 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-4">
              Viện Nghiên cứu và Phát triển Giáo dục (IFERD)
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold leading-tight mb-4 text-white">
              {current.title}
            </h1>
            <p className="text-base md:text-lg text-blue-100 mb-8 max-w-xl">
              {current.subtitle}
            </p>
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
                className="bg-white/10 hover:bg-white/20 border border-white/30 px-6 py-3 rounded-lg font-semibold transition text-white"
              >
                Tìm Hiểu Thêm
              </a>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-10 pt-8 border-t border-white/15 max-w-md">
              {STATS.map((item) => (
                <div key={item.label}>
                  <div className="text-2xl md:text-3xl font-extrabold text-amber-400">
                    {item.value}
                  </div>
                  <div className="text-xs text-blue-100">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="hidden md:flex justify-center">
          <div className="w-full max-w-md bg-white/10 border border-white/20 rounded-2xl p-6 shadow-2xl backdrop-blur-sm">
            <div className="relative h-56 rounded-xl overflow-hidden bg-gradient-to-br from-blue-400/30 to-slate-900/60 flex flex-col items-center justify-center text-center p-6">
              {current?.image && (
                <img
                  src={current.image}
                  alt={current.title}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-slate-950/55" />
              <div className="relative z-10 flex flex-col items-center">
                <GraduationCap className="w-14 h-14 text-amber-300 mb-3" />
                <div className="font-bold text-lg">Hệ sinh thái Giáo dục &amp; Nghiên cứu</div>
                <p className="text-xs text-blue-100 mt-1">
                  Slide {index + 1} / {SLIDES.length}
                </p>
              </div>
            </div>

            <div className="flex justify-between items-center mt-4">
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-white/15 hover:bg-white/25 text-sm"
              >
                <ChevronLeft className="w-4 h-4" />
                Trước
              </button>

              <div className="flex items-center gap-2">
                {SLIDES.map((slide, i) => (
                  <button
                    key={slide.title}
                    type="button"
                    aria-label={`Chuyển đến slide ${i + 1}`}
                    onClick={() => setIndex(i)}
                    className={`h-2 rounded-full transition-all ${
                      i === index ? 'w-6 bg-amber-400' : 'w-2 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleNext}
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