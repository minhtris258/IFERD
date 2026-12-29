import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, Plus, Pencil } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { getStoredToken } from '../../store/authStore';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api';

const STATUS_BADGE = {
  draft: 'bg-slate-100 text-slate-700',
  pending_vp: 'bg-amber-100 text-amber-800',
  pending_director: 'bg-blue-100 text-blue-800',
  published: 'bg-emerald-100 text-emerald-800',
  archived: 'bg-zinc-200 text-zinc-700',
  rejected: 'bg-red-100 text-red-700',
};

export default function PostsPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPosts = async () => {
    setLoading(true);
    setError('');
    try {
      const token = getStoredToken();
      const res = await fetch(`${API_BASE}/admin/posts?limit=30`, {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
      setPosts(data?.data || []);
    } catch (err) {
      setError(err?.message || 'Không tải được danh sách bài viết.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  return (
    <AdminLayout title="Quản lý bài viết & duyệt đa cấp">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="text-sm font-semibold text-slate-700">
            Danh sách bài viết ({posts.length})
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadPosts}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-lg"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Tải lại
            </button>
            <Link
              to="/admin/posts/new"
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-blue-800 hover:bg-blue-700 text-white px-3.5 py-2 rounded-lg transition"
            >
              <Plus className="w-4 h-4" />
              Thêm bài viết
            </Link>
          </div>
        </div>

        {loading && <div className="p-6 text-sm text-slate-500">Đang tải dữ liệu...</div>}
        {!loading && error && <div className="p-6 text-sm text-red-600">{error}</div>}

        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-5 py-3">Tiêu đề</th>
                  <th className="px-5 py-3">Đơn vị</th>
                  <th className="px-5 py-3">Trạng thái</th>
                  <th className="px-5 py-3">Ngày cập nhật</th>
                  <th className="px-5 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {posts.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-medium text-slate-900">{p.title}</td>
                    <td className="px-5 py-3 text-slate-600">{p.departmentCode || '-'}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          STATUS_BADGE[p.status] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-500">
                      {p.updatedAt ? new Date(p.updatedAt).toLocaleString('vi-VN') : '-'}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        to={`/admin/posts/${p._id}/edit`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:bg-blue-50 px-2.5 py-1.5 rounded-lg"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Sửa
                      </Link>
                    </td>
                  </tr>
                ))}
                {posts.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                      Chưa có bài viết nào. Bấm <strong>Thêm bài viết</strong> để tạo mới.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}