const TOKEN_KEY = 'iferd_access_token';
const USER_KEY = 'iferd_user';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAuthSession({ accessToken, user, rememberMe = true }) {
  clearAuthSession();
  const storage = rememberMe ? localStorage : sessionStorage;
  if (accessToken) storage.setItem(TOKEN_KEY, accessToken);
  if (user) storage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  } catch {
    // ignore storage errors
  }
}

export function isAuthenticated() {
  return Boolean(getStoredToken());
}