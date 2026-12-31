const TOKEN_KEY = 'iferd_access_token';
const USER_KEY = 'iferd_user';

function getActiveStorage() {
  try {
    if (localStorage.getItem(TOKEN_KEY) !== null || localStorage.getItem(USER_KEY) !== null) {
      return localStorage;
    }
    if (sessionStorage.getItem(TOKEN_KEY) !== null || sessionStorage.getItem(USER_KEY) !== null) {
      return sessionStorage;
    }
  } catch {
    // ignore storage errors
  }
  return localStorage;
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function updateStoredToken(accessToken) {
  if (!accessToken) return;
  try {
    getActiveStorage().setItem(TOKEN_KEY, accessToken);
  } catch {
    // ignore storage errors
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