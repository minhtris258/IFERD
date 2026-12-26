const ITEMS = [
  { tag: 'Hợp tác chiến lược', title: 'Chiến lược trọng điểm', desc: 'Mở rộng mạng lưới hợp tác toàn diện trong nước và quốc tế.' },
  { tag: 'Đổi mới sáng tạo', title: 'Chuyển đổi số giáo dục', desc: 'Nâng cao chất lượng giảng dạy qua nền tảng công nghệ hiện đại.' },
  { tag: 'Phát triển bền vững', title: 'Nguồn nhân lực chất lượng cao', desc: 'Trang bị kỹ năng và tư duy hội nhập toàn cầu cho thế hệ trẻ.' },
];

export default function CooperationSection() {
  return (
    <section id="cooperation" className="max-w-7xl mx-auto px-4 py-16">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">Hợp Tác &amp; Phát Triển</h2>
        <p className="text-slate-600 text-sm mt-2">Kết nối tri thức kiến tạo tương lai bền vững</p>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        {ITEMS.map((item) => (
          <div key={item.title} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <span className="text-xs font-bold text-blue-700 uppercase">{item.tag}</span>
            <h3 className="font-bold text-lg text-slate-900 mt-1 mb-2">{item.title}</h3>
            <p className="text-sm text-slate-600">{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}