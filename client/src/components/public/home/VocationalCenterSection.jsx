import { Wrench, Database, Cpu, ShieldCheck, ArrowUpRight } from 'lucide-react';

const COURSES = [
  {
    Icon: Database,
    title: 'Chỉnh lý, số hóa & quản trị tài liệu',
    desc: 'Chuẩn hóa quy trình quét, lập mục lục, bảo quản hồ sơ lưu trữ và cơ sở dữ liệu.',
  },
  {
    Icon: Cpu,
    title: 'Kỹ năng nghề số & ứng dụng AI',
    desc: 'Tự động hóa tác vụ văn phòng, xử lý dữ liệu và vận hành nền tảng trực tuyến.',
  },
  {
    Icon: ShieldCheck,
    title: 'Sát hạch & chứng chỉ năng lực nghề',
    desc: 'Thực hành theo bộ tiêu chí nghề nghiệp, liên kết doanh nghiệp tuyển dụng sau khóa học.',
  },
];

export default function VocationalCenterSection({ onOpenRegister }) {
  return (
    <section id="training-vocational" className="py-16 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-3 py-1 rounded-full">
            <Wrench className="w-3.5 h-3.5" />
            Thực hành &amp; sát hạch
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold uppercase text-[#0f3b68]">
            Trung Tâm Đào Tạo Nghề
          </h2>
          <p className="text-sm text-slate-600">
            Bồi dưỡng kỹ năng nghề thực tiễn, số hóa dữ liệu và chuẩn hóa năng lực làm việc cho cá nhân, cơ quan, doanh nghiệp.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={() => onOpenRegister?.({ track: 'Trung tâm đào tạo nghề' })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-900 text-sm font-extrabold px-5 py-2.5 transition cursor-pointer"
            >
              <span>Đăng ký khóa nghề</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {COURSES.map(({ Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-blue-300 transition flex flex-col gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0f3b68] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900">{title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}