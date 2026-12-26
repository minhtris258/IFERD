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
        <span className="text-blue-700 font-bold text-xs uppercase tracking-widest">Lĩnh vực hoạt động</span>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-2">Các Mảng Dịch Vụ Của IFERD</h2>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {SERVICES.map((s) => (
          <div key={s.title} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col">
            <h3 className="font-bold text-lg text-slate-900 mb-2">{s.title}</h3>
            <p className="text-sm text-slate-600 flex-1 mb-4">{s.desc}</p>
            <a href="#contact" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline">
              Xem thêm
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}