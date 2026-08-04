import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  apiFetch,
  clearStoredSession,
  getStoredSession,
  setStoredSession,
  AUTH_EXPIRED_EVENT,
} from '../lib/api';
import type { AuthSession, LoginRequest, LoginResponse } from '../types/auth';

type AuthContextValue = {
  session: AuthSession | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AuthSession>;
  logout: () => void;
  loginModalOpen: boolean;
  openLoginModal: (pendingPath?: string) => void;
  closeLoginModal: () => void;
  loginPendingPath: string | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function isSessionValid(session: AuthSession | null): boolean {
  return session != null && new Date(session.expiresAt).getTime() > Date.now();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => {
    const stored = getStoredSession();
    return isSessionValid(stored) ? stored : null;
  });
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginPendingPath, setLoginPendingPath] = useState<string | null>(null);

  useEffect(() => {
    const handleAuthExpired = () => setSession(null);
    window.addEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await apiFetch<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password } satisfies LoginRequest),
    });
    const next: AuthSession = {
      token: response.token,
      expiresAt: response.expiresAt,
      userId: response.userId,
      userType: response.userType,
      name: response.name,
    };
    setStoredSession(next);
    setSession(next);
    return next;
  }, []);

  const logout = useCallback(() => {
    clearStoredSession();
    setSession(null);
  }, []);

  const openLoginModal = useCallback((pendingPath?: string) => {
    if (pendingPath) setLoginPendingPath(pendingPath);
    setLoginModalOpen(true);
  }, []);

  const closeLoginModal = useCallback(() => {
    setLoginModalOpen(false);
    setLoginPendingPath(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        isAuthenticated: isSessionValid(session),
        login,
        logout,
        loginModalOpen,
        openLoginModal,
        closeLoginModal,
        loginPendingPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
