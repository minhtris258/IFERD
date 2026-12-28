import { Newspaper } from 'lucide-react';

const TICKER_ITEMS = [
  'Người lao động đi làm vào ngày lễ Quốc khánh 2/9 năm 2026 được trả lương như thế nào?',
  'Đề xuất lịch nghỉ Tết Nguyên đán 2027: Doanh nghiệp có áp dụng theo khối Nhà nước?',
  'Hỗ trợ đào tạo, bồi dưỡng nâng cao kỹ năng nghề cho người lao động tham gia BHTN',
  'Câu lạc bộ HR tổ chức đào tạo văn hóa nội bộ & định hướng nghề nghiệp',
];

function TickerStyle() {
  return (
    <style>{`
      @keyframes iferd-ticker-rtl {
        0% {
          transform: translateX(0%);
        }
        100% {
          transform: translateX(-50%);
        }
      }
      .iferd-ticker-track {
        display: inline-flex;
        width: max-content;
        white-space: nowrap;
        animation: iferd-ticker-rtl 35s linear infinite;
      }
      .iferd-ticker-viewport:hover .iferd-ticker-track {
        animation-play-state: paused;
      }
    `}</style>
  );
}

function TickerBadge({ label = 'Tin mới nhất' }) {
  return (
    <span className="inline-flex items-center gap-1.5 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded shrink-0 mr-4 z-10">
      <Newspaper className="w-3.5 h-3.5" />
      {label}
    </span>
  );
}

function TickerItem({ text, href = '#news' }) {
  return (
    <a
      href={href}
      className="group inline-flex items-center mr-10 hover:text-blue-700 align-middle"
    >
      <span
        aria-hidden="true"
        className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-orange-500 mr-2 shrink-0 transition-transform duration-200 group-hover:scale-125"
      />
      <span>{text}</span>
    </a>
  );
}

function TickerTrack({ items = TICKER_ITEMS }) {
  const loopedItems = [...items, ...items];

  return (
    <div className="iferd-ticker-viewport overflow-hidden flex-1 text-sm text-slate-700">
      <div className="iferd-ticker-track">
        {loopedItems.map((text, index) => (
          <TickerItem key={`${index}-${text}`} text={text} />
        ))}
      </div>
    </div>
  );
}

export default function NewsTicker({ items = TICKER_ITEMS, badgeLabel = 'Tin mới nhất' }) {
  return (
    <div className="bg-white border-b border-slate-200 overflow-hidden">
      <TickerStyle />
      <div className="max-w-7xl mx-auto px-4 flex items-center h-11">
        <TickerBadge label={badgeLabel} />
        <TickerTrack items={items} />
      </div>
    </div>
  );
}