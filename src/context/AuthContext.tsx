import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { getMe, logout as logoutRequest } from '../api/adminApi';
import { setUnauthenticatedHandler } from '../api/client';
import { ApiError, type AdminMe } from '../api/types';

interface AuthContextValue {
  admin: AdminMe | null;
  loading: boolean;
  refresh: () => Promise<AdminMe | null>;
  logout: () => Promise<void>;
  markLoggedIn: (admin: AdminMe) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminMe | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const me = await getMe();
      setAdmin(me);
      return me;
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.code === 'UNAUTHENTICATED')) {
        setAdmin(null);
        return null;
      }
      setAdmin(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      const { clearAllUnsavedDrafts } = await import('../lib/authRedirect');
      clearAllUnsavedDrafts();
      setAdmin(null);
    }
  }, []);

  useEffect(() => {
    setUnauthenticatedHandler(() => {
      const target = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      void import('../lib/authRedirect').then(({ rememberAdminTarget }) => {
        rememberAdminTarget(target);
        setAdmin(null);
        if (!window.location.pathname.startsWith('/admin/login')) {
          window.location.assign(`/admin/login?redirect=${encodeURIComponent(target)}`);
        }
      });
    });
    return () => setUnauthenticatedHandler(null);
  }, []);

  useEffect(() => {
    if (window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
      void refresh();
    } else {
      setLoading(false);
    }
  }, [refresh]);

  const value = useMemo(
    () => ({
      admin,
      loading,
      refresh,
      logout,
      markLoggedIn: setAdmin,
    }),
    [admin, loading, refresh, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
