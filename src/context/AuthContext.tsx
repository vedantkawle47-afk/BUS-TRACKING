import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { User } from '../mockData';
import {
  type AppRole,
  type AuthSession,
  loginWithCredentials,
  loadSession,
  saveSession,
  clearSession,
} from '../lib/auth';

interface AuthContextValue {
  user: User | null;
  role: AppRole | null;
  isAuthenticated: boolean;
  login: (role: AppRole, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => loadSession());

  const login = useCallback(async (role: AppRole, email: string, password: string) => {
    const result = loginWithCredentials(role, email, password);
    if (!result) {
      return { ok: false, error: 'Invalid email or password for this portal.' };
    }
    saveSession(result);
    setSession(result);
    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      role: session?.role ?? null,
      isAuthenticated: Boolean(session?.user),
      login,
      logout,
    }),
    [session, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
