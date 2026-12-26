import { useEffect, useState } from 'react';
import { FileText, Users, Building2, ShieldCheck } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { getStoredToken } from '../../store/authStore';

const API_BASE = import.meta.env.VITE_API_BASE_URL;

async function authGet(path) {
  const token = getStoredToken();
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export default function DashboardPage() {
  const [stats, setStats] = useState({
    posts: 0,
    users: 0,
    departments: 0,
    logs: 0,
  });

  useEffect(() => {
    let active = true;
    Promise.all([
      authGet('/admin/posts?limit=1').catch(() => ({ data: [], pagination: { total: 0 } })),
      authGet('/users?limit=1').catch(() => ({ data: [], pagination: { total: 0 } })),
      authGet('/admin/departments').catch(() => ({ data: [] })),
      authGet('/admin/audit-logs?limit=1').catch(() => ({ data: [], pagination: { total: 0 } })),
    ]).then(([p, u, d, l]) => {
      if (!active) return;
      setStats({
        posts: p?.pagination?.total ?? p?.data?.length ?? 0,
        users: u?.pagination?.total ?? u?.data?.length ?? 0,
        departments: d?.data?.length ?? 0,
        logs: l?.pagination?.total ?? l?.data?.length ?? 0,
      });
    });
    return () => {
      active = false;
    };
  }, []);

  const cards = [
    { label: 'Bài viết CMS', value: stats.posts, icon: FileText, color: 'text-blue-700 bg-blue-50' },
    { label: 'Tài khoản nội bộ', value: stats.users, icon: Users, color: 'text-emerald-700 bg-emerald-50' },
    { label: 'Đơn vị / Phòng ban', value: stats.departments, icon: Building2, color: 'text-amber-700 bg-amber-50' },
    { label: 'Nhật ký kiểm toán', value: stats.logs, icon: ShieldCheck, color: 'text-indigo-700 bg-indigo-50' },
  ];

  return (
    <AdminLayout title="Tổng quan hệ thống IFERD">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-500 uppercase">{label}</span>
              <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
                <Icon className="w-5 h-5" />
              </span>
            </div>
            <div className="text-3xl font-extrabold text-slate-900">{value}</div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}