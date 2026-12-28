const FEATURED_ITEM = {
  tag: 'Chiến lược trọng điểm',
  title: 'Mở rộng mạng lưới hợp tác toàn diện cùng các đối tác quốc tế',
  image:
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
};

const SIDE_ITEMS = [
  {
    id: 'innovation',
    tag: 'Đổi mới',
    title: 'Chuyển đổi số và ứng dụng công nghệ giáo dục',
    desc: 'Nâng cao chất lượng giảng dạy thông qua các nền tảng thông minh hiện đại.',
    image:
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'human-resource-1',
    tag: 'Phát triển',
    title: 'Đào tạo nguồn nhân lực chất lượng cao thời đại mới',
    desc: 'Trang bị đầy đủ kỹ năng và tư duy hội nhập toàn cầu cho thế hệ trẻ.',
    image:
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'human-resource-2',
    tag: 'Phát triển',
    title: 'Đào tạo nguồn nhân lực chất lượng cao thời đại mới',
    desc: 'Trang bị đầy đủ kỹ năng và tư duy hội nhập toàn cầu cho thế hệ trẻ.',
    image:
      'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=500&q=80',
  },
];

export default function CooperationSection({
  featured = FEATURED_ITEM,
  items = SIDE_ITEMS,
}) {
  return (
    <section id="cooperation" className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl md:text-3xl font-extrabold uppercase tracking-wide text-[#0f3b68]">
            Hợp Tác &amp; Phát Triển
          </h2>
          <p className="text-slate-500 italic text-sm md:text-base mt-1.5">
            Kết nối tri thức kiến tạo tương lai bền vững
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Card nổi bật bên trái */}
          <article className="lg:col-span-7 relative rounded-2xl overflow-hidden min-h-[340px] md:min-h-[440px] shadow-md group">
            <img
              src={featured.image}
              alt={featured.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent"
            />

            <div className="relative z-10 h-full flex flex-col justify-end p-6 md:p-8 text-white">
              <span className="inline-block w-fit bg-[#0f4c81] text-white text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-md mb-3">
                {featured.tag}
              </span>
              <h3 className="text-xl md:text-3xl font-extrabold leading-snug max-w-xl text-white">
                {featured.title}
              </h3>
            </div>
          </article>

          {/* Danh sách 3 card bên phải */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            {items.slice(0, 3).map((item, idx) => (
              <div
                key={item.id || `${item.title}-${idx}`}
                className="bg-white rounded-xl p-4 border border-slate-200 shadow-[0_2px_8px_rgba(15,23,42,0.04)] hover:border-blue-200 hover:shadow-md transition flex items-center gap-4 flex-1"
              >
                <div className="w-28 sm:w-32 h-24 sm:h-28 rounded-lg overflow-hidden shrink-0 bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="min-w-0">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-[#0f4c81]">
                    {item.tag}
                  </span>
                  <h4 className="font-bold text-sm md:text-[15px] text-slate-900 leading-snug mt-1">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed mt-1.5 line-clamp-2">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}