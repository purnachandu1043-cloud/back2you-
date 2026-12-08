import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  authApi,
  clearStoredAuth,
  getStoredToken,
  getStoredUser,
  isTokenExpired,
  registerUnauthorizedHandler,
  setStoredAuth,
} from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const saved = getStoredToken();
    if (!saved || isTokenExpired(saved)) {
      clearStoredAuth();
      return null;
    }
    return saved;
  });

  const [user, setUser] = useState(() => {
    const savedToken = getStoredToken();
    if (!savedToken || isTokenExpired(savedToken)) {
      return null;
    }
    return getStoredUser();
  });

  const [sessionNotice, setSessionNotice] = useState('');

  const logout = useCallback((notice = '') => {
    clearStoredAuth();
    setToken(null);
    setUser(null);
    if (notice) {
      setSessionNotice(notice);
    }
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler((message) => {
      logout(message || 'Your session expired. Please log in again.');
    });
    return () => registerUnauthorizedHandler(null);
  }, [logout]);

  const login = useCallback(async ({ email, password }) => {
    const data = await authApi.login({ email, password });
    setStoredAuth(data.token, data.user);
    setToken(data.token);
    setUser(data.user);
    setSessionNotice('');
    return data;
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    const data = await authApi.register({ name, email, password });
    return data;
  }, []);

  const clearSessionNotice = useCallback(() => {
    setSessionNotice('');
  }, []);

  const isAuthenticated = Boolean(token && user && !isTokenExpired(token));

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated,
      sessionNotice,
      clearSessionNotice,
      login,
      register,
      logout,
    }),
    [token, user, isAuthenticated, sessionNotice, clearSessionNotice, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
