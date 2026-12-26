import { useState } from 'react';
import { MapPin, FileText, UserCheck, Send } from 'lucide-react';

export default function ContactSection() {
  const [sent, setSent] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    e.currentTarget.reset();
  };

  return (
    <section id="contact" className="bg-white py-16 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 grid lg:grid-cols-2 gap-10 items-start">
        <div>
          <span className="text-blue-700 font-bold text-xs uppercase tracking-widest">Kết nối với IFERD</span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-2 mb-4">Liên Hệ Với IFERD</h2>
          <div className="space-y-3 text-sm text-slate-700 bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <p className="flex items-start gap-2">
              <FileText className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <span><strong>Giấy phép:</strong> Số C-38/2011/ĐK-KH&amp;CN do Sở KH&amp;CN Hà Nội cấp</span>
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <span><strong>Trụ sở chính:</strong> Số nhà 17, ngõ 376/35 đường Bưởi, phường Vĩnh Phúc, quận Ba Đình, TP. Hà Nội</span>
            </p>
            <p className="flex items-start gap-2">
              <UserCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <span><strong>Người đứng đầu:</strong> Giám đốc — Ông Bùi Anh Tuấn</span>
            </p>
          </div>
        </div>
        <form onSubmit={onSubmit} className="bg-slate-50 p-6 md:p-8 rounded-2xl border border-slate-200 space-y-4">
          <h3 className="font-bold text-lg text-slate-900">Gửi Form Hỗ Trợ</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <input required type="text" placeholder="Họ và tên *" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm" />
            <input required type="email" placeholder="Địa chỉ Email *" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <input type="tel" placeholder="Số điện thoại" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm" />
            <input type="text" placeholder="Tiêu đề" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm" />
          </div>
          <textarea required rows="4" placeholder="Nội dung tư vấn *" className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm" />
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 bg-blue-800 hover:bg-blue-700 text-white font-bold py-3 rounded-lg"
          >
            <Send className="w-4 h-4" />
            GỬI YÊU CẦU
          </button>
          {sent && <p className="text-xs text-emerald-700 text-center font-medium">Đã ghi nhận yêu cầu hỗ trợ.</p>}
        </form>
      </div>
    </section>
  );
}