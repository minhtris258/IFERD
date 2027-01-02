import { Globe2, Award, FileCheck2, Compass, ArrowUpRight } from 'lucide-react';

const DESTINATIONS = [
  {
    country: 'Đức & Châu Âu',
    focus: 'Dự bị đại học, đào tạo nghề hưởng lương & học bổng',
    badge: 'DE / EU',
  },
  {
    country: 'Nhật Bản & Hàn Quốc',
    focus: 'Nhật ngữ – Hàn ngữ, cao đẳng, đại học & kỹ năng đặc định',
    badge: 'JP / KR',
  },
  {
    country: 'Anh, Úc, Mỹ & Canada',
    focus: 'Cử nhân, thạc sĩ, định hướng định cư & lộ trình học thuật',
    badge: 'EN',
  },
];

const STEPS = [
  { Icon: Compass, title: 'Đánh giá hồ sơ & chọn lộ trình' },
  { Icon: Award, title: 'Săn học bổng & thư mời nhập học' },
  { Icon: FileCheck2, title: 'Chứng minh tài chính & phỏng vấn visa' },
];

export default function StudyAbroadSection({ onOpenRegister }) {
  return (
    <section id="training-abroad" className="py-16 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1d6fe0] bg-sky-50 px-3 py-1 rounded-full">
            <Globe2 className="w-3.5 h-3.5" />
            Kết nối quốc tế
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold uppercase text-[#0f3b68]">
            Tư Vấn Du Học
          </h2>
          <p className="text-sm text-slate-600">
            Đồng hành từ bước chọn trường, chuẩn bị học bổng, xử lý hồ sơ visa đến định hướng thích nghi trước khởi hành.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={() => onOpenRegister?.({ track: 'Tư vấn du học' })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f3b68] hover:bg-blue-900 text-white text-sm font-bold px-5 py-2.5 transition cursor-pointer"
            >
              <span>Nhận lộ trình du học</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {DESTINATIONS.map((d) => (
            <div
              key={d.country}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 hover:border-blue-300 hover:bg-white transition"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-extrabold text-slate-900">{d.country}</h3>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-[#0f3b68]">
                  {d.badge}
                </span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{d.focus}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
          {STEPS.map(({ Icon, title }, i) => (
            <div
              key={title}
              className="flex items-center gap-3 rounded-xl border border-sky-100 bg-[#f4f9ff] px-4 py-3"
            >
              <span className="w-8 h-8 rounded-lg bg-[#1d6fe0] text-white flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </span>
              <div className="text-xs sm:text-sm font-semibold text-slate-800">
                <span className="text-[#0f3b68] font-bold mr-1">0{i + 1}.</span>
                {title}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}