import { getStoredToken } from '../store/authStore';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api';

async function request(path, options = {}, { auth = false } = {}) {
  const token = auth ? getStoredToken() : '';
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data;
}

export const iferdApi = {
  getCategories: () => request('/public/categories'),
  getDepartments: () => request('/public/departments'),
  getPostBySlug: (slug) => request(`/public/posts/${encodeURIComponent(slug)}`),
  getAdminPosts: (params = '') =>
    request(`/admin/posts${params ? `?${params}` : ''}`, {}, { auth: true }),
  sendChat: (message) =>
    request('/public/chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),
};