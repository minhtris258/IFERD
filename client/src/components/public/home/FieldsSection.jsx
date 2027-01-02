import { useState } from 'react';
import {
  Microscope,
  Languages,
  PlaneTakeoff,
  Cpu,
  BookOpenText,
  Briefcase,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const FIELDS = [
  {
    Icon: Microscope,
    title: 'Nghiên cứu khoa học giáo dục',
    desc: 'Nghiên cứu lý luận, thực tiễn và ứng dụng khoa học giáo dục.',
  },
  {
    Icon: Languages,
    title: 'Đào tạo ngôn ngữ',
    desc: 'Xây dựng chương trình và giảng dạy ngoại ngữ đáp ứng chuẩn quốc tế.',
  },
  {
    Icon: PlaneTakeoff,
    title: 'Tư vấn du học',
    desc: 'Định hướng, kết nối và hỗ trợ cơ hội học tập tại nước ngoài.',
  },
  {
    Icon: Cpu,
    title: 'Thông tin khoa học và công nghệ',
    desc: 'Tra cứu, tổng hợp và chỉ dẫn thông tin khoa học và công nghệ.',
  },
  {
    Icon: BookOpenText,
    title: 'Tạp chí điện tử',
    desc: 'Xuất bản, lưu trữ và phổ biến các công bố, bài viết chuyên ngành.',
  },
  {
    Icon: Briefcase,
    title: 'Giáo dục nghề nghiệp',
    desc: 'Đào tạo kỹ năng nghề, nâng cao năng lực thực hành cho người học.',
  },
];

const MOBILE_INITIAL_COUNT = 4;

export default function FieldsSection() {
  const [showAllMobile, setShowAllMobile] = useState(false);

  return (
    <section id="about" className="bg-white py-16 border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-slate-500 italic text-sm md:text-base mt-1.5">
            Giới thiệu về IFERD 2
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-[#0f3b68] mt-2">
            Lĩnh Vực Hoạt Động Trọng Tâm
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FIELDS.map(({ Icon, title, desc }, idx) => {
            const hiddenOnMobile = !showAllMobile && idx >= MOBILE_INITIAL_COUNT;

            return (
              <div
                key={title}
                className={`group relative overflow-hidden p-5 rounded-xl bg-slate-50 border border-slate-200/80 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:bg-white hover:border-blue-300 hover:shadow-[0_14px_30px_-10px_rgba(15,59,104,0.18)] ${
                  hiddenOnMobile ? 'hidden sm:block' : 'block'
                }`}
              >
                {/* Thanh nhấn chạy từ trái sang phải khi hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0f3b68] via-blue-600 to-amber-400 scale-x-0 origin-left transition-transform duration-300 ease-out group-hover:scale-x-100"
                />

                {/* Ánh sáng mờ nhẹ góc trên phải */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-8 -top-8 w-24 h-24 rounded-full bg-blue-500/0 blur-xl transition-all duration-300 group-hover:bg-blue-500/10"
                />

                <div className="relative z-10 w-11 h-11 rounded-lg bg-blue-100 text-[#0f3b68] flex items-center justify-center mb-4 transition-all duration-300 group-hover:bg-[#0f3b68] group-hover:text-amber-300 group-hover:scale-110 group-hover:-rotate-3">
                  <Icon className="w-5 h-5 transition-transform duration-300 group-hover:scale-105" />
                </div>

                <h3 className="relative z-10 font-bold text-slate-900 mb-2 transition-colors duration-200 group-hover:text-[#0f3b68]">
                  {title}
                </h3>

                <p className="relative z-10 text-sm text-slate-600 leading-relaxed transition-colors duration-200 group-hover:text-slate-700">
                  {desc}
                </p>
              </div>
            );
          })}
        </div>

        {FIELDS.length > MOBILE_INITIAL_COUNT && (
          <div className="mt-8 flex justify-center sm:hidden">
            <button
              type="button"
              onClick={() => setShowAllMobile((prev) => !prev)}
              aria-expanded={showAllMobile}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-blue-200 bg-blue-50/70 text-[#0f3b68] text-sm font-bold hover:bg-blue-100 transition cursor-pointer"
            >
              {showAllMobile ? (
                <>
                  <span>Thu gọn</span>
                  <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>Xem thêm ({FIELDS.length - MOBILE_INITIAL_COUNT})</span>
                  <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
