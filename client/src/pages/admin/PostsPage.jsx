import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RefreshCw, Plus, Pencil, Eye, ExternalLink, Trash2, RotateCcw } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminRequest } from '../../api/adminClient';
import { notify } from '../../utils/notify';

const STATUS_BADGE = {
  draft: 'bg-slate-100 text-slate-700',
  pending_vp: 'bg-amber-100 text-amber-800',
  pending_director: 'bg-blue-100 text-blue-800',
  published: 'bg-emerald-100 text-emerald-800',
  archived: 'bg-zinc-200 text-zinc-700',
  rejected: 'bg-red-100 text-red-700',
};

export default function PostsPage() {
  const [searchParams] = useSearchParams();
  const postTypeFilter = (searchParams.get('postType') || '').trim();
  const isTrash = searchParams.get('trash') === '1';

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPosts = async (skipCache = false) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ limit: '30' });
      if (postTypeFilter) qs.set('postType', postTypeFilter);
      if (isTrash) qs.set('trash', '1');

      const data = await adminRequest(`/admin/posts?${qs.toString()}`, { skipCache });
      setPosts(data?.data || []);
    } catch (err) {
      notify.error(err?.message || 'Không tải được danh sách bài viết.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, [postTypeFilter, isTrash]);

  const runAction = async (path, method, confirmText, successText = 'Thao tác thành công.') => {
    if (confirmText && !window.confirm(confirmText)) return;
    try {
      await adminRequest(path, { method });
      notify.success(successText);
      await loadPosts(true);
    } catch (err) {
      notify.error(err?.message || 'Thao tác thất bại.');
    }
  };

  const trashParams = new URLSearchParams(searchParams);
  if (isTrash) trashParams.delete('trash');
  else trashParams.set('trash', '1');

  const openPreview = async (postId) => {
    try {
      const res = await adminRequest(`/admin/posts/${postId}/preview-token`, { method: 'POST' });
      const url = res?.data?.url;
      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        notify.error('Không nhận được đường dẫn xem trước.');
      }
    } catch (err) {
      notify.error(err?.message || 'Không tạo được link xem trước.');
    }
  };

  const newPostHref = postTypeFilter
    ? `/admin/posts/new?postType=${encodeURIComponent(postTypeFilter)}`
    : '/admin/posts/new';

  return (
    <AdminLayout
      title={
        postTypeFilter
          ? `Quản lý bài viết • ${postTypeFilter}`
          : 'Quản lý bài viết & duyệt đa cấp'
      }
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="text-sm font-semibold text-slate-700">
            Danh sách bài viết ({posts.length})
          </div>
          <div className="flex items-center gap-2">
            {postTypeFilter && (
              <Link
                to="/admin/posts"
                className="text-xs font-semibold text-slate-600 hover:bg-slate-100 px-3 py-1.5 rounded-lg"
              >
                Tất cả loại
              </Link>
            )}
            <Link
              to={`/admin/posts?${trashParams.toString()}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 px-3 py-1.5 rounded-lg"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {isTrash ? 'Quay lại danh sách' : 'Thùng rác'}
            </Link>
            <button
              type="button"
              onClick={() => loadPosts(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-lg"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Tải lại
            </button>
            <Link
              to={newPostHref}
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-blue-800 hover:bg-blue-700 text-white px-3.5 py-2 rounded-lg transition"
            >
              <Plus className="w-4 h-4" />
              Thêm bài viết
            </Link>
          </div>
        </div>

        {loading && <div className="p-6 text-sm text-slate-500">Đang tải dữ liệu...</div>}

        {!loading && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-5 py-3">Tiêu đề</th>
                  <th className="px-5 py-3">Loại</th>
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
                    <td className="px-5 py-3 font-mono text-xs text-slate-600">
                      {p.postType || '-'}
                    </td>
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
                    <td className="px-5 py-3 text-right space-x-1">
                      {isTrash ? (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              runAction(`/admin/posts/${p._id}/restore`, 'POST', null, 'Đã khôi phục bài viết.')
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 px-2.5 py-1.5 rounded-lg"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Khôi phục
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              runAction(
                                `/admin/posts/${p._id}/permanent`,
                                'DELETE',
                                `Xoá vĩnh viễn "${p.title}"? Không thể khôi phục.`,
                                'Đã xóa vĩnh viễn bài viết.'
                              )
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:bg-red-50 px-2.5 py-1.5 rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Xoá vĩnh viễn
                          </button>
                        </>
                      ) : (
                        <>
                          {p.status === 'published' ? (
                            <a
                              href={`/posts/${p.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 px-2 py-1.5 rounded-lg"
                              title="Xem bài công khai"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openPreview(p._id)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:bg-amber-50 px-2 py-1.5 rounded-lg"
                              title="Xem trước bản nháp"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <Link
                            to={`/admin/posts/${p._id}/edit`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:bg-blue-50 px-2.5 py-1.5 rounded-lg"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Sửa
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              runAction(
                                `/admin/posts/${p._id}`,
                                'DELETE',
                                `Chuyển "${p.title}" vào thùng rác?`,
                                'Đã chuyển vào thùng rác.'
                              )
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:bg-red-50 px-2 py-1.5 rounded-lg"
                            title="Chuyển vào thùng rác"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {posts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                      {isTrash ? 'Thùng rác trống.' : 'Chưa có bài viết nào.'}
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