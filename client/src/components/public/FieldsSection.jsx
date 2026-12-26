import {
  Microscope,
  GraduationCap,
  Lightbulb,
  Handshake,
  Cpu,
  Globe,
  Database,
  Puzzle,
} from 'lucide-react';

const FIELDS = [
  { Icon: Microscope, title: 'Nghiên cứu khoa học & Giáo dục', desc: 'Nghiên cứu lý luận, thực tiễn và ứng dụng khoa học giáo dục.' },
  { Icon: GraduationCap, title: 'Đào tạo', desc: 'Phát triển các chương trình đào tạo và chia sẻ tri thức.' },
  { Icon: Lightbulb, title: 'Đổi mới', desc: 'Khuyến khích sáng kiến và các mô hình giáo dục mới.' },
  { Icon: Handshake, title: 'Kết nối', desc: 'Kết nối chuyên gia, tổ chức và cộng đồng.' },
  { Icon: Cpu, title: 'Thông tin khoa học và công nghệ', desc: 'Tra cứu, chỉ dẫn thông tin khoa học và công nghệ.' },
  { Icon: Globe, title: 'Ngôn ngữ và tư vấn du học', desc: 'Đào tạo ngoại ngữ, tư vấn cơ hội học tập quốc tế.' },
  { Icon: Database, title: 'Số hóa dữ liệu giáo dục', desc: 'Số hóa tài liệu, phát triển dữ liệu và công nghệ giáo dục.' },
  { Icon: Puzzle, title: 'Giáo dục hòa nhập và mầm non', desc: 'Hỗ trợ giáo dục hòa nhập và mầm non thực nghiệm.' },
];

export default function FieldsSection() {
  return (
    <section id="about" className="bg-white py-16 border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-blue-700 font-bold text-xs uppercase tracking-widest">Giới thiệu về IFERD</span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-2">Lĩnh Vực Hoạt Động Trọng Tâm</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FIELDS.map(({ Icon, title, desc }) => (
            <div key={title} className="p-5 rounded-xl bg-slate-50 border border-slate-100">
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center mb-3">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2">{title}</h3>
              <p className="text-sm text-slate-600">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}