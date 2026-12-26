import { useEffect, useState } from 'react';
import { ShieldCheck, Phone, Clock, MessageCircle } from 'lucide-react';

export default function TopBar() {
  const [clockText, setClockText] = useState('');

  useEffect(() => {
    const tick = () => {
      setClockText(
        new Date().toLocaleString('vi-VN', {
          weekday: 'long',
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-slate-900 text-white text-xs py-2 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            Giấy phép: <strong>C-38/2011/ĐK-KH&amp;CN</strong>
          </span>
          <span className="hidden sm:inline opacity-40">|</span>
          <span className="inline-flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-amber-400" />
            Hotline: <strong>1900 xxxx</strong>
          </span>
          <span className="hidden sm:inline opacity-40">|</span>
          <span className="bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-medium">
            Bản Thử Nghiệm
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 opacity-90">
            <Clock className="w-3.5 h-3.5 text-blue-300" />
            {clockText}
          </span>
          <a href="#contact" className="inline-flex items-center gap-1 hover:text-amber-300 transition">
            <MessageCircle className="w-3.5 h-3.5" />
            Zalo
          </a>
        </div>
      </div>
    </div>
  );
}