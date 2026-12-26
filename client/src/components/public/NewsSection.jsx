import { Calendar, ArrowRight, Bell } from 'lucide-react';

export default function NewsSection({ posts = [], loading = false }) {
  const featured = posts[0] || {
    title: 'Người lao động đi làm vào ngày lễ Quốc khánh 2/9 năm 2026 được trả lương như thế nào?',
    excerpt: 'Căn cứ theo Điều 98 và Điều 112 Bộ luật Lao động 2019, quy định về lịch nghỉ và tiền lương dịp Quốc khánh 2/9/2026...',
    publishedAt: '06/10/2026',
  };
  const sidePosts = posts.slice(1, 3);

  return (
    <section id="news" className="max-w-7xl mx-auto px-4 py-14">
      <div className="grid lg:grid-cols-3 gap-8">
        <article className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
          <div className="h-60 bg-gradient-to-br from-blue-900 to-blue-500 flex items-end p-6 text-white">
            <span className="inline-flex items-center gap-1.5 bg-amber-400 text-slate-900 text-xs font-bold px-3 py-1 rounded-full">
              <Calendar className="w-3.5 h-3.5" />
              {loading ? 'Đang tải...' : `${featured.publishedAt || '06/10/2026'} • Nổi bật`}
            </span>
          </div>
          <div className="p-6 flex-1 flex flex-col">
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-3">{featured.title}</h2>
            <p className="text-slate-600 text-sm leading-relaxed mb-5 flex-1">{featured.excerpt}</p>
            <a href="#contact" className="inline-flex items-center gap-1.5 text-blue-700 font-semibold text-sm hover:underline">
              Đọc bài viết
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </article>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
            <h3 className="font-bold text-slate-900 uppercase text-sm border-b border-slate-100 pb-3 mb-4">
              Tin Tức – Sự Kiện
            </h3>
            <div className="space-y-4">
              {(sidePosts.length
                ? sidePosts
                : [
                    { id: '1', title: 'Đề xuất lịch nghỉ Tết Nguyên đán 2027: Doanh nghiệp có áp dụng theo khối Nhà nước?' },
                    { id: '2', title: 'Câu lạc bộ HR tổ chức đào tạo văn hóa nội bộ giúp nhân viên gắn kết' },
                  ]
              ).map((item) => (
                <a key={item._id || item.id} href="#news" className="block text-sm font-semibold text-slate-800 hover:text-blue-700">
                  {item.title}
                </a>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
            <h3 className="inline-flex items-center gap-1.5 font-bold text-slate-900 uppercase text-sm border-b border-slate-100 pb-3 mb-4 w-full">
              <Bell className="w-4 h-4 text-amber-500" />
              Thông Báo
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-700">
              <li>• Thông báo tuyển sinh các khóa bồi dưỡng &amp; ngoại ngữ quý I</li>
              <li>• Lịch sát hạch kỹ năng nghề &amp; tra cứu chứng chỉ trực tuyến</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}