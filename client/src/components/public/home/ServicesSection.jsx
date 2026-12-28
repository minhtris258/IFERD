import { ArrowRight } from 'lucide-react';

const SERVICES = [
  { title: 'Nghiên cứu', desc: 'Nghiên cứu khoa học, ứng dụng và triển khai chương trình phát triển nhân lực.' },
  { title: 'Tập huấn', desc: 'Tổ chức tập huấn, bồi dưỡng nâng cao năng lực cho cá nhân và doanh nghiệp.' },
  { title: 'Tư vấn', desc: 'Tư vấn chuyên môn, giáo dục, đào tạo và giải pháp theo nhu cầu đối tác.' },
  { title: 'Dịch vụ thông tin', desc: 'Khai thác và phát triển dịch vụ thông tin, dữ liệu giáo dục và nghiên cứu.' },
];

export default function ServicesSection() {
  return (
    <section id="services" className="max-w-7xl mx-auto px-4 py-16">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-slate-500 italic text-sm md:text-base mt-1.5">
          Lĩnh vực hoạt động
        </span>
        <h2 className="text-2xl md:text-3xl font-extrabold text-[#0f3b68] mt-2">
          Các Mảng Dịch Vụ Của IFERD
        </h2>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {SERVICES.map((s) => (
          <div
            key={s.title}
            className="group relative overflow-hidden bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 flex flex-col transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-blue-300 hover:shadow-[0_14px_30px_-10px_rgba(15,59,104,0.18)]"
          >
            {/* Thanh nhấn chạy từ trái sang phải khi hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0f3b68] via-blue-600 to-amber-400 scale-x-0 origin-left transition-transform duration-300 ease-out group-hover:scale-x-100"
            />

            {/* Vệt sáng mờ nhẹ góc trên phải */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-8 w-24 h-24 rounded-full bg-blue-500/0 blur-xl transition-all duration-300 group-hover:bg-blue-500/10"
            />

            <h3 className="relative z-10 font-bold text-lg text-slate-900 mb-2 transition-colors duration-200 group-hover:text-[#0f3b68]">
              {s.title}
            </h3>

            <p className="relative z-10 text-sm text-slate-600 leading-relaxed flex-1 mb-5 transition-colors duration-200 group-hover:text-slate-700">
              {s.desc}
            </p>

            <a
              href="#contact"
              className="relative z-10 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0f3b68] transition-colors duration-200 group-hover:text-orange-600"
            >
              <span>Xem thêm</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 ease-out group-hover:translate-x-1.5" />
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}