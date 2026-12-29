import { useState } from 'react';
import { Download, Upload } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminRequest } from '../../api/adminClient';

export default function ToolsPage() {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleExport = async () => {
    setError('');
    setMessage('');
    try {
      const data = await adminRequest('/admin/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `iferd-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMessage('Đã xuất file backup JSON.');
    } catch (err) {
      setError(err.message || 'Xuất dữ liệu thất bại.');
    }
  };

  const handleImport = async (file) => {
    if (!file) return;
    setError('');
    setMessage('');
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const res = await adminRequest('/admin/import', { method: 'POST', body: json });
      setMessage(res?.message || 'Đã nhập dữ liệu.');
    } catch (err) {
      setError(err.message || 'File JSON không hợp lệ.');
    }
  };

  return (
    <AdminLayout title="Công cụ: Backup / Import-Export">
      {message && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          {message}
        </div>
      )}
      {error && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-sm">
          <h2 className="font-bold text-slate-900">Xuất dữ liệu (Export JSON)</h2>
          <p className="text-sm text-slate-600">
            Sao lưu Post Types, Categories, Tags, Pages và Posts ra file JSON.
          </p>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 bg-blue-800 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold"
          >
            <Download className="w-4 h-4" />
            Tải bản backup
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-sm">
          <h2 className="font-bold text-slate-900">Nhập dữ liệu (Import JSON)</h2>
          <p className="text-sm text-slate-600">
            Chọn file JSON đã xuất để đồng bộ/upsert theo slug.
          </p>
          <label className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer">
            <Upload className="w-4 h-4" />
            Chọn file JSON
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => handleImport(e.target.files?.[0])}
            />
          </label>
        </div>
      </div>
    </AdminLayout>
  );
}