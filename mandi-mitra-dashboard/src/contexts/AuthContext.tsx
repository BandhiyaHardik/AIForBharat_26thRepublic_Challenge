import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { UserRole } from '../types';

interface StoredAuthState {
  signedIn?: boolean;
  account?: string;
  deviceLabel?: string;
  lastSignin?: string;
  name?: string;
  role?: UserRole;
  farmerId?: string;
  email?: string;
  id?: string;
  [key: string]: unknown;
}

export interface AuthState {
  isAuthenticated: boolean;
  account?: string;
  deviceLabel?: string;
  lastSignin?: string;
  name?: string;
  role?: UserRole;
  farmerId?: string;
  email?: string;
  id?: string;
  raw: StoredAuthState | null;
  error?: string;
}

interface AuthContextValue {
  state: AuthState;
  hydrated: boolean;
  refresh: () => void;
  refreshSession: () => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
}

export const AUTH_STORAGE_KEY = 'mandi-mitra-auth-state';

const defaultState: AuthState = {
  isAuthenticated: false,
  raw: null,
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const parseStoredState = (value: string | null): AuthState => {
  if (!value) {
    return { ...defaultState };
  }

  try {
    const parsed = JSON.parse(value) as StoredAuthState;
    const isAuthenticated = Boolean(parsed.signedIn);
    const account = typeof parsed.account === 'string' && parsed.account.length > 0
      ? parsed.account
      : undefined;
    const name = typeof parsed.name === 'string' && parsed.name.length > 0 ? parsed.name : undefined;
    const role = typeof parsed.role === 'string' ? parsed.role as UserRole : undefined;
    const farmerId = typeof parsed.farmerId === 'string' ? parsed.farmerId : undefined;
    const email = typeof parsed.email === 'string' ? parsed.email : undefined;
  const id = typeof parsed.id === 'string' ? parsed.id : undefined;

    const lastSignin = typeof parsed.lastSignin === 'string' ? parsed.lastSignin : undefined;
    const deviceLabel = typeof parsed.deviceLabel === 'string' ? parsed.deviceLabel : undefined;

    return {
      isAuthenticated,
      account,
      deviceLabel,
      lastSignin,
      name,
      role,
      farmerId,
      email,
      id,
      raw: parsed,
    };
  } catch (error) {
    console.warn('Unable to parse stored auth state', error);
    return {
      ...defaultState,
      error: error instanceof Error ? error.message : 'Unknown parse error',
    };
  }
};

const readAuthState = (): AuthState => {
  if (typeof window === 'undefined') {
    return { ...defaultState };
  }

  try {
    const stored = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return parseStoredState(stored);
  } catch (error) {
    console.warn('Error reading auth state from storage', error);
    return {
      ...defaultState,
      error: error instanceof Error ? error.message : 'Unknown storage error',
    };
  }
};

export const AuthProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [state, setState] = useState<AuthState>(() => readAuthState());
  const hydrated = typeof window !== 'undefined';

  const syncState = useCallback(() => {
    setState(readAuthState());
  }, []);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === AUTH_STORAGE_KEY) {
        syncState();
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [syncState]);

  const refreshSession = useCallback(async () => {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      const response = await fetch('/api/auth/session', {
        credentials: 'include',
        cache: 'no-store',
      });
      if (!response.ok) {
        return;
      }

      const payload = await response.json();
      if (payload?.authenticated) {
        const user = payload.user ?? {};
        const nextStored: StoredAuthState = {
          signedIn: true,
          id: user.id ?? state.raw?.id ?? state.id,
          account: user.account ?? user.email ?? state.account,
          name: typeof user.name === 'string' ? user.name : user.name?.en ?? state.name,
          role: user.role,
          farmerId: user.farmerId,
          email: user.email,
          deviceLabel: state.raw?.deviceLabel ?? 'This device',
          lastSignin: user.lastLogin ?? state.lastSignin ?? new Date().toISOString(),
        };
        try {
          window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextStored));
        } catch (error) {
          console.warn('Unable to persist session state', error);
        }
        setState({
          isAuthenticated: true,
          id: typeof nextStored.id === 'string' ? nextStored.id : undefined,
          account: nextStored.account,
          deviceLabel: nextStored.deviceLabel,
          lastSignin: nextStored.lastSignin,
          name: nextStored.name,
          role: nextStored.role,
          farmerId: nextStored.farmerId,
          email: nextStored.email,
          raw: nextStored,
        });
      } else {
        window.localStorage.removeItem(AUTH_STORAGE_KEY);
        setState({ ...defaultState });
      }
    } catch (error) {
      console.warn('Failed to refresh auth session', error);
    }
  }, [state.account, state.lastSignin, state.name, state.raw]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const timer = window.setTimeout(() => {
      refreshSession().catch(() => undefined);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refreshSession]);

  const logout = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(AUTH_STORAGE_KEY);
      } catch (error) {
        console.warn('Unable to remove auth state on logout', error);
      }

      fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      }).catch((error) => {
        console.warn('Failed to notify server on logout', error);
      });
    }
    setState({ ...defaultState });
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    state,
    hydrated,
    refresh: syncState,
    refreshSession,
    logout,
    isAdmin: state.role === 'admin',
  }), [state, hydrated, syncState, logout, refreshSession]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthProvider;
