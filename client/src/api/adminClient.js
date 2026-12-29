import {
  clearAuthSession,
  getStoredToken,
  updateStoredToken,
} from '../store/authStore';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api';

const DEFAULT_GET_TTL_MS = 15_000;
const inflightGets = new Map();
const getCache = new Map();

let refreshPromise = null;

export function invalidateAdminCache(prefix = '') {
  if (!prefix) {
    getCache.clear();
    return;
  }
  for (const key of getCache.keys()) {
    if (key.includes(prefix)) getCache.delete(key);
  }
}

async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.accessToken) {
        throw new Error(data?.message || 'Phiên đăng nhập đã hết hạn.');
      }
      updateStoredToken(data.accessToken);
      return data.accessToken;
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

async function rawFetch(path, { method = 'GET', body, isFormData = false, token = '' }) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!isFormData && body !== undefined) headers['Content-Type'] = 'application/json';

  return fetch(`${API_BASE}${path}`, {
    method,
    credentials: 'include',
    headers,
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });
}

async function executeRequest(
  path,
  { method = 'GET', body, isFormData = false, _retry = false, overrideToken = '' } = {}
) {
  const upperMethod = String(method || 'GET').toUpperCase();
  const token = overrideToken || getStoredToken();
  const res = await rawFetch(path, { method: upperMethod, body, isFormData, token });
  const data = await res.json().catch(() => ({}));

  const isAuthEndpoint = path.startsWith('/auth/login') || path.startsWith('/auth/refresh');
  if (res.status === 401 && !_retry && !isAuthEndpoint) {
    try {
      const nextToken = await refreshAccessToken();
      return executeRequest(path, {
        method: upperMethod,
        body,
        isFormData,
        _retry: true,
        overrideToken: nextToken,
      });
    } catch (err) {
      clearAuthSession();
      getCache.clear();
      if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
        window.location.replace('/login');
      }
      throw err;
    }
  }

  if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);

  if (upperMethod !== 'GET') {
    const basePath = path.split('?')[0];
    invalidateAdminCache(basePath.includes('/post-types') ? '/post-types' : '');
  }

  return data;
}

export async function adminRequest(
  path,
  {
    method = 'GET',
    body,
    isFormData = false,
    _retry = false,
    cacheTtlMs = DEFAULT_GET_TTL_MS,
    skipCache = false,
  } = {}
) {
  const upperMethod = String(method || 'GET').toUpperCase();

  if (upperMethod !== 'GET' || isFormData || _retry) {
    return executeRequest(path, { method: upperMethod, body, isFormData, _retry });
  }

  const token = getStoredToken() || '';
  const cacheKey = `${token}:${path}`;
  const now = Date.now();

  if (!skipCache && cacheTtlMs > 0) {
    const cached = getCache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      return cached.data;
    }
  }

  if (inflightGets.has(cacheKey)) {
    return inflightGets.get(cacheKey);
  }

  const promise = executeRequest(path, { method: 'GET', _retry: false })
    .then((data) => {
      if (!skipCache && cacheTtlMs > 0) {
        getCache.set(cacheKey, { data, expiresAt: Date.now() + cacheTtlMs });
      }
      return data;
    })
    .finally(() => {
      inflightGets.delete(cacheKey);
    });

  inflightGets.set(cacheKey, promise);
  return promise;
}

export async function uploadMedia(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) throw new Error('Chưa chọn file tải lên.');
  const fd = new FormData();
  for (const f of files) fd.append('files', f);
  const res = await adminRequest('/uploads/media', {
    method: 'POST',
    body: fd,
    isFormData: true,
    skipCache: true,
  });
  invalidateAdminCache('/media');
  return res?.data || [];
}