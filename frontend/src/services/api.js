const envBaseUrl = import.meta.env.VITE_API_BASE_URL
  ? `${import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '')}/api`
  : '';

const API_URL = (
  import.meta.env.VITE_API_URL ||
  envBaseUrl ||
  (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api')
).replace(/\/$/, '');

const TOKEN_KEY = 'back2you_token';
const USER_KEY = 'back2you_user';

export const getStoredToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setStoredAuth = (token, user) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage quota errors
  }
};

export const clearStoredAuth = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {
    // Ignore storage errors
  }
};

export const isTokenExpired = (token) => {
  if (!token || typeof token !== 'string') return true;
  const parts = token.split('.');
  if (parts.length !== 3) return true;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    if (!payload.exp) return false;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
};

let onUnauthorizedCallback = null;

export const registerUnauthorizedHandler = (handler) => {
  onUnauthorizedCallback = handler;
};

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export const apiRequest = async (endpoint, options = {}) => {
  const { method = 'GET', body, auth = false, headers = {}, signal } = options;

  const requestHeaders = {
    ...headers,
  };

  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getStoredToken();
    if (!token || isTokenExpired(token)) {
      if (onUnauthorizedCallback) {
        onUnauthorizedCallback('Your session has expired. Please log in again.');
      }
      throw new ApiError('Your session has expired. Please log in again.', 401, null);
    }
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw err;
    }
    throw new ApiError(
      import.meta.env.DEV
        ? 'Unable to reach the Back2You server. Make sure the backend is running on port 5000.'
        : 'Unable to reach the Back2You server. Please try again in a moment.',
      0,
      null
    );
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : null;

  if (!response.ok) {
    const message = data?.message || `Request failed with status ${response.status}`;
    if (response.status === 401 && auth && onUnauthorizedCallback) {
      onUnauthorizedCallback(message);
    }
    throw new ApiError(message, response.status, data);
  }

  return data;
};

export const authApi = {
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload }),
};

export const lostApi = {
  create: (payload) => apiRequest('/lost', { method: 'POST', body: payload, auth: true }),
  getAll: (signal) => apiRequest('/lost', { signal }),
  getMyReports: (signal) => apiRequest('/lost/my-reports', { auth: true, signal }),
  getById: (id, signal) => apiRequest(`/lost/${id}`, { signal }),
};

export const foundApi = {
  create: (payload) => apiRequest('/found', { method: 'POST', body: payload, auth: true }),
  getAll: (signal) => apiRequest('/found', { signal }),
  getMyReports: (signal) => apiRequest('/found/my-reports', { auth: true, signal }),
  getById: (id, signal) => apiRequest(`/found/${id}`, { signal }),
};

export const matchesApi = {
  find: () => apiRequest('/matches/find', { method: 'POST', auth: true }),
  getMyMatches: (signal) => apiRequest('/matches/my-matches', { auth: true, signal }),
};

export { API_URL };
