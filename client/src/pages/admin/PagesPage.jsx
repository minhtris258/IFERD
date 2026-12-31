import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileCode2, Plus, Pencil, Trash2, RefreshCw, Eye, ExternalLink } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminRequest } from '../../api/adminClient';
import { notify } from '../../utils/notify';

export default function PagesPage() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPages = async (skipCache = false) => {
    setLoading(true);
    try {
      const res = await adminRequest('/admin/pages', { skipCache });
      setPages(res?.data || []);
    } catch (err) {
      notify.error(err?.message || 'Không tải được danh sách trang.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPages();
  }, []);

  const openPreview = async (pageId) => {
    try {
      const res = await adminRequest(`/admin/pages/${pageId}/preview-token`, { method: 'POST' });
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

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa trang này?')) return;
    try {
      await adminRequest(`/admin/pages/${id}`, { method: 'DELETE' });
      notify.success('Đã xóa trang.');
      await loadPages(true);
    } catch (err) {
      notify.error(err?.message || 'Xóa trang thất bại.');
    }
  };

  return (
    <AdminLayout title="Quản lý Trang (Pages)">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <FileCode2 className="w-4 h-4 text-blue-700" />
            Danh sách trang ({pages.length})
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadPages(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-lg"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Tải lại
            </button>
            <Link
              to="/admin/pages/new"
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-blue-800 hover:bg-blue-700 text-white px-3.5 py-2 rounded-lg"
            >
              <Plus className="w-4 h-4" />
              Thêm trang
            </Link>
          </div>
        </div>

        {loading && <div className="p-6 text-sm text-slate-500">Đang tải...</div>}

        {!loading && (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
              <tr>
                <th className="px-5 py-3">Tiêu đề</th>
                <th className="px-5 py-3">Slug</th>
                <th className="px-5 py-3">Template</th>
                <th className="px-5 py-3">Trạng thái</th>
                <th className="px-5 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pages.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-medium text-slate-900">
                    {p.parentId ? '↳ ' : ''}
                    {p.title}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-slate-500">/{p.slug}</td>
                  <td className="px-5 py-3 text-slate-600">{p.template}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        p.status === 'published'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right space-x-1">
                    {p.status === 'published' ? (
                      <a
                        href={`/pages/${p.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 px-2 py-1.5 rounded-lg"
                        title="Xem trang công khai"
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
                      to={`/admin/pages/${p._id}/edit`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:bg-blue-50 px-2.5 py-1.5 rounded-lg"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Sửa
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(p._id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
}