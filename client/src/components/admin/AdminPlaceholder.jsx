import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function AdminPlaceholder({ title = 'Khu vực quản trị IFERD' }) {
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-6 text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-lg font-bold text-slate-900">{title}</h1>
        <p className="text-sm text-slate-600">
          Khung route đã sẵn sàng để nối tiếp với CMS bài viết, duyệt đa cấp và RBAC.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center bg-blue-800 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg"
        >
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}