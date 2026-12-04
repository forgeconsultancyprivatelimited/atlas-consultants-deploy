import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiFetch, setAuthToken } from '../lib/api';

export type ServerRole =
  | 'SUPER_ADMIN'
  | 'MANAGING_DIRECTOR'
  | 'CEO'
  | 'CFO'
  | 'CTO'
  | 'CHRO'
  | 'MARKETING_CLIENT'
  | 'ADMIN'
  | 'CLIENT';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: ServerRole;
  status: 'ACTIVE' | 'INACTIVE';
  mustResetPassword: boolean;
  createdAt: string;
  lastLogin: string | null;
  permissions: string[];
}

export interface AuthClientProfile {
  id: string;
  user_id: string;
  client_code: string;
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  gstin: string;
  billing_address: string;
  country: string;
  currency: string;
  service_category: string;
  assigned_team_member: string;
  notes: string;
  status: 'ACTIVE' | 'INACTIVE';
  created_at: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  client: AuthClientProfile | null;
  loading: boolean;
  isStaff: boolean;
  isClient: boolean;
  hasPermission: (perm: string) => boolean;
  refreshAuth: () => Promise<void>;
  loginClient: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginAdmin: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  setAuthData: (user: AuthUser | null, client: AuthClientProfile | null, token?: string) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STAFF_ROLES: ServerRole[] = [
  'SUPER_ADMIN',
  'MANAGING_DIRECTOR',
  'CEO',
  'CFO',
  'CTO',
  'CHRO',
  'MARKETING_CLIENT',
  'ADMIN',
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [client, setClient] = useState<AuthClientProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ user: AuthUser; client: AuthClientProfile | null }>('/api/auth/me');
      if (res.ok && res.data?.user) {
        setUser(res.data.user);
        setClient(res.data.client || null);
      } else {
        setUser(null);
        setClient(null);
      }
    } catch {
      setUser(null);
      setClient(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const setAuthData = (u: AuthUser | null, c: AuthClientProfile | null, token?: string) => {
    if (token !== undefined) {
      setAuthToken(token);
    }
    setUser(u);
    setClient(c);
  };

  const loginClient = async (email: string, password: string) => {
    const res = await apiFetch<any>('/api/auth/client/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok || !res.data?.user) {
      return { ok: false, error: res.data?.error || 'Client authentication failed.' };
    }
    setAuthData(res.data.user, res.data.client || null, res.data.token);
    return { ok: true };
  };

  const loginAdmin = async (username: string, password: string) => {
    const res = await apiFetch<any>('/api/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok || !res.data?.user) {
      return { ok: false, error: res.data?.error || 'Administrative authentication failed.' };
    }
    setAuthData(res.data.user, null, res.data.token);
    return { ok: true };
  };

  const logout = async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    setAuthToken(null);
    setUser(null);
    setClient(null);
  };

  const isStaff = Boolean(user && STAFF_ROLES.includes(user.role));
  const isClient = Boolean(user && user.role === 'CLIENT');

  const hasPermission = (perm: string): boolean => {
    if (!user || !isStaff) return false;
    if (user.permissions.includes('*')) return true;
    return user.permissions.includes(perm);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        client,
        loading,
        isStaff,
        isClient,
        hasPermission,
        refreshAuth,
        loginClient,
        loginAdmin,
        logout,
        setAuthData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
