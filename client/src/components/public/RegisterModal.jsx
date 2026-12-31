import { useState } from 'react';
import { X } from 'lucide-react';
import { notify } from '../../utils/notify';

export default function RegisterModal({ isOpen, onClose }) {
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const onSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    notify.success('Đã gửi đăng ký thành công!', 'register-submit-success');
    e.currentTarget.reset();
    setTimeout(() => {
      setSubmitting(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 relative shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
          aria-label="Đóng modal"
        >
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-xl font-bold text-slate-900">Đăng Ký Tư Vấn Ngay</h3>
        <p className="text-sm text-slate-500 mt-1 mb-4">Chuyên viên tư vấn sẽ liên hệ trong vòng 24h.</p>
        <form onSubmit={onSubmit} className="space-y-3">
          <input required type="text" placeholder="Họ và tên *" className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          <input required type="tel" placeholder="Số điện thoại *" className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          <input required type="email" placeholder="Email *" className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          <textarea rows="2" placeholder="Ghi chú thêm" className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-slate-900 font-bold py-3 rounded-lg"
          >
            {submitting ? 'ĐANG GỬI...' : 'GỬI THÔNG TIN ĐĂNG KÝ'}
          </button>
        </form>
      </div>
    </div>
  );
}
