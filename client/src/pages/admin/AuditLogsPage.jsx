import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { getStoredToken } from '../../store/authStore';

const API_BASE = import.meta.env.VITE_API_BASE_URL;

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const token = getStoredToken();
      const res = await fetch(`${API_BASE}/admin/audit-logs?limit=50`, {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
      setLogs(data?.data || []);
    } catch (err) {
      setError(err?.message || 'Không tải được nhật ký kiểm toán.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  return (
    <AdminLayout title="Nhật ký kiểm toán (Audit Logs)">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="text-sm font-semibold text-slate-700">
            50 bản ghi gần nhất ({logs.length})
          </div>
          <button
            type="button"
            onClick={loadLogs}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-lg"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Tải lại
          </button>
        </div>

        {loading && <div className="p-6 text-sm text-slate-500">Đang tải dữ liệu...</div>}
        {!loading && error && <div className="p-6 text-sm text-red-600">{error}</div>}

        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-5 py-3">Thời gian</th>
                  <th className="px-5 py-3">Hành động</th>
                  <th className="px-5 py-3">Module</th>
                  <th className="px-5 py-3">Vai trò</th>
                  <th className="px-5 py-3">Đơn vị</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 text-slate-500">
                      {log.createdAt ? new Date(log.createdAt).toLocaleString('vi-VN') : '-'}
                    </td>
                    <td className="px-5 py-3 font-semibold text-slate-900">{log.action}</td>
                    <td className="px-5 py-3 text-slate-600">{log.module}</td>
                    <td className="px-5 py-3 text-blue-700 font-medium">{log.roleCode || '-'}</td>
                    <td className="px-5 py-3 text-slate-600">{log.departmentCode || '-'}</td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                      Chưa có nhật ký nào.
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