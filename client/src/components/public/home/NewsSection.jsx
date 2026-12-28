import { Calendar, ArrowRight, ChevronRight } from 'lucide-react';

export default function NewsSection({ posts = [], announcements = [], loading = false }) {
  const featured = posts[0] || {
    title: 'Người lao động đi làm vào ngày lễ Quốc khánh 2/9 năm 2026 được trả lương như thế nào?',
    excerpt:
      'Căn cứ theo Điều 98 và Điều 112 Bộ luật Lao động 2019, quy định về lịch nghỉ và tiền lương dịp Quốc khánh 2/9/2026 được áp dụng như sau: Quy định về lịch nghỉ lễ Số ngày nghỉ: Người...',
    publishedAt: '06/10/2026',
    thumbnail:
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1000&q=80',
  };

  const sidePosts =
    posts.slice(1, 5).length > 0
      ? posts.slice(1, 5)
      : [
          {
            id: '1',
            title:
              'Đề xuất lịch nghỉ Tết Nguyên đán 2027: Doanh nghiệp có áp dụng theo khối Nhà nước?',
            publishedAt: '06/10/2026',
            thumbnail:
              'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=300&q=80',
          },
        ];

  const noticeItems =
    announcements.length > 0
      ? announcements
      : [
          {
            id: 'n1',
            title: 'Người lao động đi làm vào ngày lễ Quốc khánh 2/9 năm 2026 được trả...',
          },
        ];

  return (
    <section id="news" className="max-w-7xl mx-auto px-4 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Cột 1: Bài viết nổi bật */}
        <article className="lg:col-span-5 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
            {featured.thumbnail ? (
              <img
                src={featured.thumbnail}
                alt={featured.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blue-900 to-blue-600" />
            )}
          </div>

          <div className="p-5 flex-1 flex flex-col">
            <div className="inline-flex items-center gap-1.5 text-slate-500 text-xs mb-2.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>{loading ? 'Đang tải...' : featured.publishedAt || '06/10/2026'}</span>
            </div>

            <h2 className="text-lg md:text-xl font-bold text-slate-900 leading-snug mb-2.5">
              {featured.title}
            </h2>

            <p className="text-slate-600 text-sm leading-relaxed mb-5 line-clamp-3 flex-1">
              {featured.excerpt}
            </p>

            <div>
              <a
                href="#contact"
                className="inline-flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-2 rounded-md transition-colors"
              >
                Đọc bài viết
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </article>

        {/* Cột 2: Tin tức - Sự kiện */}
        <div className="lg:col-span-4 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden min-h-[420px] flex flex-col">
          <div className="relative bg-gradient-to-r from-[#123d6b] via-[#1c568c] to-[#123d6b] px-5 py-3.5 text-center overflow-hidden">
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(circle_at_center,_#ffffff_1px,_transparent_1px)] [background-size:12px_12px]" />
            <h3 className="relative text-white font-bold uppercase text-base tracking-wide">
              Tin Tức - Sự Kiện
            </h3>
          </div>

          <div className="p-5 flex-1 flex flex-col">
            <div className="space-y-4">
              {sidePosts.map((item) => (
                <a
                  key={item._id || item.id}
                  href="#news"
                  className="group flex items-start justify-between gap-3 pb-4 border-b border-slate-100 last:border-b-0 last:pb-0"
                >
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 leading-snug line-clamp-3">
                      {item.title}
                    </h4>
                    <div className="inline-flex items-center gap-1 text-xs text-slate-500 mt-2">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{item.publishedAt || '06/10/2026'}</span>
                    </div>
                  </div>

                  {item.thumbnail && (
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="w-24 h-16 rounded-md object-cover shrink-0 border border-slate-100"
                    />
                  )}
                </a>
              ))}
            </div>

            <div className="mt-6">
              <a
                href="#news"
                className="inline-flex items-center gap-1 text-orange-500 hover:text-orange-600 text-sm font-semibold"
              >
                Xem tất cả bài viết
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Cột 3: Thông báo */}
        <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden self-start">
          <div className="relative bg-gradient-to-r from-[#123d6b] via-[#1c568c] to-[#123d6b] px-5 py-3.5 text-center overflow-hidden">
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(circle_at_center,_#ffffff_1px,_transparent_1px)] [background-size:12px_12px]" />
            <h3 className="relative text-white font-bold uppercase text-base tracking-wide">
              Thông Báo
            </h3>
          </div>

          <div className="p-5">
            <ul className="space-y-3">
              {noticeItems.map((item) => (
                <li key={item._id || item.id}>
                  <a
                    href="#news"
                    className="group flex items-start gap-2 text-sm text-slate-700 hover:text-blue-700 leading-snug"
                  >
                    <ChevronRight className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{item.title}</span>
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-5">
              <a
                href="#news"
                className="inline-flex items-center gap-1 text-orange-500 hover:text-orange-600 text-sm font-semibold"
              >
                Xem tất cả
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}