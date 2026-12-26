import { BookOpen, CheckCircle2 } from 'lucide-react';

const TRACKS = [
  { title: 'Khoa Nghề Sơ Cấp', items: ['Điều dưỡng & Chăm sóc', 'Đầu bếp & Nhà hàng', 'Ô tô & Cơ điện tử'] },
  { title: 'Khoa Ngoại Ngữ', items: ['Tiếng Anh giao tiếp', 'Luyện thi IELTS (5.5 – 6.5+)', 'Tiếng Anh chuyên ngành'] },
  { title: 'Tư Vấn Du Học', items: ['Du học Đức, Nhật Bản', 'Du học Hàn Quốc, Úc', 'Định hướng trước khi bay'] },
  { title: 'Khảo Thí Kỹ Năng', items: ['Đánh giá Kỹ năng nghề QG', 'Tra cứu chứng chỉ online', 'Thi thử lý thuyết chuẩn'] },
];

export default function TrainingSection({ onOpenRegister }) {
  return (
    <section id="training" className="max-w-7xl mx-auto px-4 py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
        <div>
          <span className="text-blue-700 font-bold text-xs uppercase tracking-widest">Trung tâm Giáo dục Nghề nghiệp</span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">Đào Tạo &amp; Du Học</h2>
        </div>
        <button
          type="button"
          onClick={onOpenRegister}
          className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold px-5 py-2.5 rounded-lg text-sm"
        >
          <BookOpen className="w-4 h-4" />
          Đăng ký học ngay
        </button>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {TRACKS.map((t) => (
          <div key={t.title} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-900 mb-3">{t.title}</h3>
            <ul className="text-sm text-slate-600 space-y-2">
              {t.items.map((i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                  <span>{i}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}