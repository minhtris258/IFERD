import { MonitorPlay, ArrowRight } from 'lucide-react';

const LMS_CARDS = [
  { tag: 'Danh mục 1', title: 'Luyện đề & thi trực tuyến', desc: 'Tiếng Anh giao tiếp, IELTS (5.5–6.5), Tiếng Anh chuyên ngành.' },
  { tag: 'Danh mục 2', title: 'Giáo dục nghề nghiệp sơ cấp', desc: 'Điều dưỡng & Sức khỏe quốc tế, Kỹ thuật Chế biến món ăn.' },
  { tag: 'Danh mục 3', title: 'Đánh giá năng lực mọi lứa tuổi', desc: 'Ngân hàng đề thi thử IELTS, sát hạch Kỹ năng nghề QG.' },
];

export default function LmsSection({ onOpenRegister }) {
  return (
    <section id="lms" className="bg-blue-50 py-16 border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
          <div>
            <span className="inline-flex items-center gap-1.5 text-amber-600 font-bold text-xs uppercase tracking-widest">
              <MonitorPlay className="w-4 h-4" />
              Cổng Đào Tạo Trực Tuyến
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">LMS.IFERD.EDU.VN</h2>
          </div>
          <button
            type="button"
            onClick={onOpenRegister}
            className="bg-blue-800 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-lg text-sm"
          >
            Đăng Nhập / Đăng Ký LMS
          </button>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {LMS_CARDS.map((c) => (
            <div key={c.title} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <div className="text-xs font-bold text-blue-700 uppercase mb-2">{c.tag}</div>
              <h3 className="font-bold text-lg text-slate-900 mb-2">{c.title}</h3>
              <p className="text-sm text-slate-600 mb-4">{c.desc}</p>
              <a href="#contact" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline">
                Xem khóa học
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}