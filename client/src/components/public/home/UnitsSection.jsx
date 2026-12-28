import { useState } from 'react';
import {
  School,
  GraduationCap,
  FlaskConical,
  BookOpen,
  Layers,
  Lightbulb,
  ChevronDown,
} from 'lucide-react';

const FALLBACK_UNITS = [
  {
    code: '1',
    name: 'Trường mầm non',
    description: 'Cơ sở giáo dục mầm non đạt chuẩn',
    icon: School,
    theme: {
      badgeBg: 'bg-amber-50',
      iconColor: 'text-amber-500',
    },
    children: [],
  },
  {
    code: '2',
    name: 'Trung tâm đào tạo trực thuộc',
    description: 'Cơ sở ngoại ngữ, du học & học thuật',
    icon: GraduationCap,
    theme: {
      badgeBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    children: [
      'Ngoại ngữ & du học',
      'Số hóa dữ liệu & lưu trữ',
      'Kỹ năng nghề nghiệp',
      'Giáo dục hòa nhập',
    ],
  },
  {
    code: '3',
    name: 'Viện nghiên cứu',
    description: 'Nghiên cứu ứng dụng & phát triển khoa học',
    icon: FlaskConical,
    theme: {
      badgeBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    children: [],
  },
  {
    code: '4',
    name: 'Trường trực thuộc',
    description: 'Đào tạo đại học & sau đại học',
    icon: BookOpen,
    theme: {
      badgeBg: 'bg-sky-50',
      iconColor: 'text-sky-600',
    },
    children: [
      'Quản trị & Kinh doanh',
      'Đào tạo Quốc tế',
      'Khoa học liên ngành',
    ],
  },
  {
    code: '5',
    name: 'Đơn vị phục vụ, dịch vụ',
    description: 'Hỗ trợ đào tạo, xuất bản & đánh giá',
    icon: Layers,
    theme: {
      badgeBg: 'bg-orange-50',
      iconColor: 'text-orange-500',
    },
    children: [
      'Thư viện số & học liệu',
      'Tạp chí khoa học',
      'Đánh giá & kiểm định nghiên cứu',
    ],
  },
  {
    code: '6',
    name: 'Đơn vị khác',
    description: 'Các tổ chức & đối tác trực thuộc',
    icon: Lightbulb,
    theme: {
      badgeBg: 'bg-purple-50',
      iconColor: 'text-purple-600',
    },
    children: [],
  },
];

export default function UnitsSection({ departments = [] }) {
  const [activeCode, setActiveCode] = useState('4');
  const [expandedCode, setExpandedCode] = useState(null);

  const list = FALLBACK_UNITS.map((fallback, idx) => {
    const apiItem = departments[idx];
    if (!apiItem) return fallback;
    return {
      ...fallback,
      code: apiItem.code || fallback.code,
      name: apiItem.name || fallback.name,
      description: apiItem.description || apiItem.blockCode || fallback.description,
      children: Array.isArray(apiItem.children) ? apiItem.children : fallback.children,
    };
  }).slice(0, 6);

  const handleSelect = (unit) => {
    setActiveCode(unit.code);
    if (unit.children?.length) {
      setExpandedCode((prev) => (prev === unit.code ? null : unit.code));
    }
  };

  return (
    <section id="units" className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="text-2xl md:text-3xl font-extrabold uppercase tracking-wide text-[#0f3b68]">
            Các Đơn Vị Thành Viên &amp; Trực Thuộc
          </h2>
          <p className="text-slate-500 italic text-sm md:text-base mt-2">
            Đổi mới sáng tạo - Trách nhiệm quốc gia - Phát triển bền vững
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {list.map((unit) => {
            const Icon = unit.icon;
            const isActive = activeCode === unit.code;
            const isExpanded = expandedCode === unit.code;
            const hasChildren = unit.children && unit.children.length > 0;

            return (
              <div
                key={unit.code || unit.name}
                onMouseEnter={() => {
                  if (hasChildren) setExpandedCode(unit.code);
                }}
                onMouseLeave={() => {
                  if (hasChildren) {
                    setExpandedCode((prev) => (prev === unit.code ? null : prev));
                  }
                }}
                className={`group relative rounded-xl border transition-all duration-200 ${
                  isExpanded ? 'z-30' : 'z-10 hover:z-20'
                } ${
                  isActive
                    ? 'bg-[#0d355e] border-[#0d355e] text-white shadow-md'
                    : 'bg-white border-slate-200 text-slate-900 hover:border-slate-300 shadow-[0_2px_8px_rgba(15,23,42,0.04)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelect(unit)}
                  aria-expanded={hasChildren ? isExpanded : undefined}
                  className="w-full p-5 flex items-center gap-4 text-left cursor-pointer"
                >
                  <div
                    className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isActive
                        ? 'bg-white/10 border border-white/15 text-amber-400'
                        : `${unit.theme.badgeBg} ${unit.theme.iconColor}`
                    }`}
                  >
                    <Icon className="w-7 h-7 stroke-[1.75]" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        className={`text-base md:text-[17px] font-bold leading-snug ${
                          isActive ? 'text-white' : 'text-[#0f3b68]'
                        }`}
                      >
                        {unit.name}
                      </h3>
                      {hasChildren && (
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                            isActive ? 'text-emerald-300' : 'text-slate-500'
                          } ${isExpanded ? 'rotate-180' : ''}`}
                        />
                      )}
                    </div>
                    <p
                      className={`text-xs md:text-sm mt-1 line-clamp-1 ${
                        isActive ? 'text-blue-100' : 'text-slate-500'
                      }`}
                    >
                      {unit.description}
                    </p>
                  </div>
                </button>

                {hasChildren && (
                  <div
                    className={`absolute left-[-1px] right-[-1px] top-full mt-1 rounded-b-xl border shadow-xl px-5 py-3.5 text-xs md:text-sm space-y-1.5 transition-all duration-150 origin-top ${
                      isExpanded
                        ? 'opacity-100 translate-y-0 pointer-events-auto visible'
                        : 'opacity-0 -translate-y-1 pointer-events-none invisible'
                    } ${
                      isActive
                        ? 'bg-[#0d355e] border-[#0d355e] text-blue-100'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    {unit.children.map((child) => (
                      <a
                        key={child}
                        href="#contact"
                        className="flex items-center gap-2 py-1 hover:text-amber-500 transition-colors"
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            isActive ? 'bg-amber-400' : 'bg-[#0f3b68]'
                          }`}
                        />
                        <span>{child}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}