import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { adminApi } from '../services/adminApi';
import type { AdminUser } from '../types';

interface AuthContextValue {
  admin: AdminUser | null;
  loading: boolean;
  needsSetup: boolean;
  refreshSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<AdminUser>;
  setup: (payload: { name: string; email: string; password: string; setupToken?: string }) => Promise<AdminUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);

  const refreshSession = useCallback(async () => {
    setLoading(true);
    try {
      const status = await adminApi.getSetupStatus();
      setNeedsSetup(status.needsSetup);
      if (status.needsSetup) {
        setAdmin(null);
      } else {
        try {
          const me = await adminApi.me();
          setAdmin(me);
        } catch {
          setAdmin(null);
        }
      }
    } catch {
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = async (email: string, password: string) => {
    const res = await adminApi.login({ email, password });
    setAdmin(res.data.admin);
    setNeedsSetup(false);
    return res.data.admin;
  };

  const setup = async (payload: { name: string; email: string; password: string; setupToken?: string }) => {
    const res = await adminApi.setupFirstAdmin(payload);
    setAdmin(res.data.admin);
    setNeedsSetup(false);
    return res.data.admin;
  };

  const logout = async () => {
    await adminApi.logout().catch(() => {});
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, loading, needsSetup, refreshSession, login, setup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
