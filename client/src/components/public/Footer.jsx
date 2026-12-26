import { Globe, MapPin, Shield } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-blue-100 py-12 text-sm">
      <div className="max-w-7xl mx-auto px-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <div className="font-extrabold text-white text-xl mb-2">IFERD</div>
          <p className="text-xs leading-relaxed flex items-start gap-1.5">
            <Shield className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>Viện Nghiên cứu và Phát triển Giáo dục (IFERD). Giấy phép: C-38/2011/ĐK-KH&amp;CN.</span>
          </p>
        </div>
        <div>
          <h4 className="text-white font-bold mb-3">Thông Tin Trụ Sở</h4>
          <p className="text-xs leading-relaxed flex items-start gap-1.5">
            <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>17, ngõ 376/35 đường Bưởi, Vĩnh Phúc, Ba Đình, Hà Nội</span>
          </p>
        </div>
        <div>
          <h4 className="text-white font-bold mb-3">Tên Miền</h4>
          <ul className="text-xs space-y-1.5">
            <li className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-blue-300" />
              iferd.edu.vn / iferd.org.vn
            </li>
            <li className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-blue-300" />
              lms.iferd.edu.vn
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-bold mb-3">Hệ Thống Trực Tuyến</h4>
          <ul className="text-xs space-y-1.5">
            <li><a href="#lms" className="hover:text-amber-300">Cổng Học LMS</a></li>
            <li><a href="#training" className="hover:text-amber-300">Tra cứu văn bằng chứng chỉ</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}