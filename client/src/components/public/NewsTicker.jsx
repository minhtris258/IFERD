import { Newspaper } from 'lucide-react';

const TICKER_ITEMS = [
  'Người lao động đi làm vào ngày lễ Quốc khánh 2/9 năm 2026 được trả lương như thế nào?',
  'Đề xuất lịch nghỉ Tết Nguyên đán 2027: Doanh nghiệp có áp dụng theo khối Nhà nước?',
  'Hỗ trợ đào tạo, bồi dưỡng nâng cao kỹ năng nghề cho người lao động tham gia BHTN',
  'Câu lạc bộ HR tổ chức đào tạo văn hóa nội bộ & định hướng nghề nghiệp',
];

export default function NewsTicker() {
  return (
    <div className="bg-white border-b border-slate-200 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 flex items-center h-11">
        <span className="inline-flex items-center gap-1.5 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded shrink-0 mr-4">
          <Newspaper className="w-3.5 h-3.5" />
          Tin mới nhất
        </span>
        <div className="overflow-hidden flex-1 whitespace-nowrap text-sm text-slate-700">
          {TICKER_ITEMS.map((text) => (
            <a key={text} href="#news" className="inline-block mr-10 hover:text-blue-700">
              • {text}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}