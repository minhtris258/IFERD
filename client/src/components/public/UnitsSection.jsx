import { Building2 } from 'lucide-react';

export default function UnitsSection({ departments = [] }) {
  const fallback = [
    { code: '1', name: 'Trường mầm non', description: 'Cơ sở giáo dục mầm non đạt chuẩn.' },
    { code: '2', name: 'Trung tâm đào tạo trực thuộc', description: 'Ngoại ngữ & du học, Số hóa dữ liệu, Nghề nghiệp, Hòa nhập.' },
    { code: '3', name: 'Viện nghiên cứu', description: 'Nghiên cứu ứng dụng & phát triển khoa học.' },
    { code: '4', name: 'Trường trực thuộc', description: 'Quản trị & Kinh doanh, Quốc tế, Khoa học liên ngành.' },
    { code: '5', name: 'Đơn vị phục vụ, dịch vụ', description: 'Thư viện số, Tạp chí khoa học, Đánh giá nghiên cứu.' },
    { code: '6', name: 'Đơn vị khác', description: 'Các tổ chức & đối tác trực thuộc.' },
  ];
  const list = departments.length ? departments.slice(0, 6) : fallback;

  return (
    <section id="units" className="bg-slate-900 text-white py-16">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-extrabold">Các Đơn Vị Thành Viên &amp; Trực Thuộc</h2>
          <p className="text-blue-200 text-sm mt-2">Đổi mới sáng tạo – Trách nhiệm quốc gia – Phát triển bền vững</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {list.map((d) => (
            <div key={d.code || d.name} className="bg-white/10 border border-white/15 rounded-xl p-5">
              <div className="flex items-center gap-2 text-amber-300 font-bold mb-1">
                <Building2 className="w-4 h-4 shrink-0" />
                <h3>{d.name}</h3>
              </div>
              <p className="text-sm text-blue-100">{d.description || d.blockCode}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}