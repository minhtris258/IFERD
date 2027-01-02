import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import hero1 from '../../../assets/hero-1.png';
import hero2 from '../../../assets/hero-2.png';

const SLIDES = [
  {
    title: 'Viện Nghiên cứu & Phát triển Giáo dục',
    subtitle: 'Nghiên cứu – Giáo dục – Đổi mới – Kết nối',
    image: hero1,
  },
  {
    title: 'Chuyển đổi số & Đào tạo hội nhập',
    subtitle: 'Đồng hành nâng cao chất lượng giáo dục và nhân lực số',
    image: hero2,
  },
];

const AUTO_PLAY_MS = 5000;

export default function HeroSection({ onOpenRegister }) {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const current = SLIDES[index];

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
      className="relative overflow-hidden bg-slate-900 min-h-[680px] md:min-h-[760px] flex items-center"
    >
      {/* Ảnh nền full toàn section */}
      {SLIDES.map((slide, i) => (
        <img
          key={slide.title}
          src={slide.image}
          alt={slide.title}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
            i === index ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />
      ))}

      {/* Lớp phủ nhẹ bên trái giúp chữ rõ nét */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#071f38]/90 via-[#0f3b68]/65 to-[#0f3b68]/20"
      />

      {/* Nội dung tối giản: chữ + 2 nút */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-36">
        <div className="max-w-2xl space-y-6">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.15] tracking-tight">
            {current.title}
          </h1>

          <p className="text-base md:text-lg text-sky-100/95 leading-relaxed max-w-xl">
            {current.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenRegister}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold px-6 py-3 shadow-sm transition cursor-pointer"
            >
              <span>Đăng ký ngay</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href="#about"
              className="inline-flex items-center rounded-xl border border-white/40 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold px-6 py-3 backdrop-blur-sm transition"
            >
              Tìm hiểu thêm
            </a>
          </div>
        </div>
      </div>

      {/* Chấm chuyển slide */}
      {SLIDES.length > 1 && (
        <div className="absolute bottom-6 inset-x-0 z-10 flex items-center justify-center gap-2">
          {SLIDES.map((slide, i) => (
            <button
              key={slide.title}
              type="button"
              aria-label={`Xem slide ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                i === index
                  ? 'w-7 bg-amber-400'
                  : 'w-2 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}