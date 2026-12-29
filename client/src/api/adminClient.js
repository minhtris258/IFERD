import { getStoredToken } from '../store/authStore';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api';

export async function adminRequest(path, { method = 'GET', body, isFormData = false } = {}) {
  const token = getStoredToken();
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!isFormData && body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: 'include',
    headers,
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
  return data;
}

export async function uploadMedia(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) throw new Error('Chưa chọn file tải lên.');
  const fd = new FormData();
  for (const f of files) fd.append('files', f);
  const res = await adminRequest('/uploads/media', { method: 'POST', body: fd, isFormData: true });
  return res?.data || [];
}