import { Building2 } from 'lucide-react';

const DEFAULT_PARTNERS = [
  { id: 'p1', name: 'ĐHQG Hà Nội', sector: 'Giáo dục & Nghiên cứu', logo: '' },
  { id: 'p2', name: 'ĐH Bách Khoa', sector: 'Kỹ thuật & Công nghệ', logo: '' },
  { id: 'p3', name: 'Học viện Chính sách', sector: 'Quản lý & Đào tạo', logo: '' },
  { id: 'p4', name: 'Viện Khoa học Giáo dục', sector: 'Nghiên cứu chiến lược', logo: '' },
  { id: 'p5', name: 'Trung tâm Chuyển đổi số', sector: 'Công nghệ số', logo: '' },
  { id: 'p6', name: 'Hiệp hội Doanh nghiệp', sector: 'Kết nối nhân lực', logo: '' },
  { id: 'p7', name: 'Tập đoàn Công nghệ', sector: 'R&D & Đổi mới', logo: '' },
  { id: 'p8', name: 'Hệ thống Đào tạo Nghề', sector: 'Kỹ năng nghề', logo: '' },
  { id: 'p9', name: 'Quỹ Phát triển Giáo dục', sector: 'Tài trợ & Học bổng', logo: '' },
  { id: 'p10', name: 'Mạng lưới Trường phổ thông', sector: 'Liên kết sư phạm', logo: '' },
];

function PartnerStyles() {
  return (
    <style>{`
      @keyframes iferd-partner-ltr {
        0% {
          transform: translateX(-50%);
        }
        100% {
          transform: translateX(0%);
        }
      }

      @keyframes iferd-partner-rtl {
        0% {
          transform: translateX(0%);
        }
        100% {
          transform: translateX(-50%);
        }
      }

      .iferd-partner-row {
        --gap: 1rem;
        --visible: 2;
        display: flex;
        width: max-content;
        gap: var(--gap);
      }

      @media (min-width: 640px) {
        .iferd-partner-row {
          --visible: 3;
        }
      }

      @media (min-width: 1024px) {
        .iferd-partner-row {
          --visible: 5;
        }
      }

      .iferd-partner-ltr {
        animation: iferd-partner-ltr 28s linear infinite;
      }

      .iferd-partner-rtl {
        animation: iferd-partner-rtl 28s linear infinite;
      }

      .iferd-partner-viewport:hover .iferd-partner-ltr,
      .iferd-partner-viewport:hover .iferd-partner-rtl {
        animation-play-state: paused;
      }

      .iferd-partner-card {
        flex: 0 0 calc((100% - (var(--visible) - 1) * var(--gap)) / var(--visible));
        min-width: 10px;
      }
    `}</style>
  );
}

function PartnerCard({ partner }) {
  return (
    <div className="iferd-partner-card bg-white border border-slate-200 rounded-xl px-4 py-4 shadow-sm hover:border-blue-300 hover:shadow transition flex flex-col items-center justify-center text-center h-28">
      {partner.logo ? (
        <img
          src={partner.logo}
          alt={partner.name}
          className="max-h-11 max-w-[140px] object-contain mb-2"
        />
      ) : (
        <div className="w-10 h-10 rounded-lg bg-blue-50 text-[#123d6b] flex items-center justify-center mb-2">
          <Building2 className="w-5 h-5" />
        </div>
      )}
      <div className="text-sm font-bold text-slate-900 line-clamp-1">
        {partner.name}
      </div>
      {partner.sector && (
        <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
          {partner.sector}
        </div>
      )}
    </div>
  );
}

function PartnerRow({ items, direction = 'ltr', duration = 28 }) {
  const looped = [...items, ...items];
  const animClass = direction === 'rtl' ? 'iferd-partner-rtl' : 'iferd-partner-ltr';

  return (
    <div className="iferd-partner-viewport relative overflow-hidden">
      <div
        className={`iferd-partner-row ${animClass}`}
        style={{ animationDuration: `${duration}s` }}
      >
        {looped.map((partner, idx) => (
          <PartnerCard key={`${direction}-${idx}-${partner.id || partner.name}`} partner={partner} />
        ))}
      </div>
    </div>
  );
}

export default function PartnersMarquee({
  partners = DEFAULT_PARTNERS,
  title = 'Đối Tác Liên Kết',
  subtitle = 'Đồng hành cùng hệ thống viện nghiên cứu, trường đại học và doanh nghiệp',
}) {
  const source = partners.length >= 10 ? partners : [...partners, ...DEFAULT_PARTNERS].slice(0, 10);
  const topRow = source.slice(0, 5);
  const bottomRow = source.slice(5, 10);

  return (
    <section id="partners" className="max-w-7xl mx-auto px-4 py-12">
      <PartnerStyles />

      <div className="text-center mb-8">
        <h2 className="text-2xl md:text-3xl font-extrabold text-2xl md:text-3xl font-extrabold text-[#0f3b68] mt-2 uppercase tracking-wide">
          {title}
        </h2>
        {subtitle && (
          <p className="text-slate-500 italic text-sm md:text-base mt-1.5">{subtitle}</p>
        )}
      </div>

      <div className="space-y-4">
        <PartnerRow items={topRow} direction="ltr" duration={28} />
        <PartnerRow items={bottomRow} direction="rtl" duration={32} />
      </div>
    </section>
  );
}