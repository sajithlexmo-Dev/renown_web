'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import {
  AdminPageKey,
  DEFAULT_USER_PAGE_ACCESS,
  PageAccessMap,
  UserRole,
  canRoleAccessPage,
  normalizePageAccess,
} from '@/lib/accessControlShared';

interface AuthContextValue {
  loading: boolean;
  authenticated: boolean;
  userId: string | null;
  username: string | null;
  role: UserRole | null;
  pageAccess: PageAccessMap;
  needsSetup: boolean;
  envManaged: boolean;
  storageMode: 'supabase' | 'local';
  loginSlug: string | null;
  token: string | null;
  setSession: (
    token: string | null,
    username: string | null,
    nextLoginSlug?: string | null,
    nextRole?: UserRole | null,
    nextPageAccess?: PageAccessMap | null,
    nextUserId?: string | null
  ) => void;
  setLoginSlug: (slug: string | null) => void;
  setPageAccess: (nextAccess: PageAccessMap) => void;
  canAccessPage: (pageKey: AdminPageKey) => boolean;
  refreshStatus: () => Promise<void>;
  logout: () => Promise<void>;
  authHeaders: () => Record<string, string>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [pageAccess, setPageAccessState] = useState<PageAccessMap>({
    ...DEFAULT_USER_PAGE_ACCESS,
  });
  const [needsSetup, setNeedsSetup] = useState(false);
  const [envManaged, setEnvManaged] = useState(false);
  const [storageMode, setStorageMode] = useState<'supabase' | 'local'>('local');
  const [loginSlug, setLoginSlug] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const fetchStatus = useCallback(async (activeToken: string | null) => {
    try {
      const headers: Record<string, string> = {};
      if (activeToken) {
        headers.Authorization = `Bearer ${activeToken}`;
      }
      const res = await fetch('/api/auth/status', {
        cache: 'no-store',
        credentials: 'include',
        headers,
      });
      if (!res.ok) return;
      const data = await res.json();
      setAuthenticated(Boolean(data.authenticated));
      setUserId(data.userId || null);
      setUsername(data.username || null);
      setRole(
        data.role === 'admin' || data.role === 'user' ? data.role : null
      );
      if (data.pageAccess) {
        setPageAccessState(normalizePageAccess(data.pageAccess));
      } else if (!data.authenticated) {
        setPageAccessState({ ...DEFAULT_USER_PAGE_ACCESS });
      }
      setNeedsSetup(Boolean(data.needsSetup));
      setEnvManaged(Boolean(data.envManaged));
      setStorageMode(data.storageMode === 'supabase' ? 'supabase' : 'local');
      setLoginSlug(data.loginSlug || null);
    } catch {
      // Preserve current auth state on transient error
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      await fetchStatus(null);
      if (active) {
        setLoading(false);
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [fetchStatus]);

  const setSession = useCallback(
    (
      nextToken: string | null,
      nextUsername: string | null,
      nextLoginSlug?: string | null,
      nextRole?: UserRole | null,
      nextPageAccess?: PageAccessMap | null,
      nextUserId?: string | null
    ) => {
      setToken(nextToken);
      setUsername(nextUsername);
      setAuthenticated(Boolean(nextToken || nextUsername));
      setNeedsSetup(false);
      if (nextRole !== undefined) {
        setRole(nextRole);
      }
      if (nextPageAccess) {
        setPageAccessState(normalizePageAccess(nextPageAccess));
      }
      if (nextUserId !== undefined) {
        setUserId(nextUserId);
      }
      if (nextLoginSlug !== undefined) {
        setLoginSlug(nextLoginSlug);
      }
    },
    []
  );

  const setPageAccess = useCallback((nextAccess: PageAccessMap) => {
    setPageAccessState(normalizePageAccess(nextAccess));
  }, []);

  const canAccessPage = useCallback(
    (pageKey: AdminPageKey) => {
      if (!authenticated) return false;
      return canRoleAccessPage(role, pageAccess, pageKey);
    },
    [authenticated, role, pageAccess]
  );

  const refreshStatus = useCallback(async () => {
    await fetchStatus(token);
  }, [fetchStatus, token]);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
    } finally {
      setToken(null);
      setUserId(null);
      setUsername(null);
      setRole(null);
      setPageAccessState({ ...DEFAULT_USER_PAGE_ACCESS });
      setAuthenticated(false);
      setLoginSlug(null);
    }
  }, [token]);

  const authHeaders = useCallback(() => {
    const headers: Record<string, string> = {
      'X-Requested-With': 'XMLHttpRequest',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  }, [token]);

  return (
    <AuthContext.Provider
      value={{
        loading,
        authenticated,
        userId,
        username,
        role,
        pageAccess,
        needsSetup,
        envManaged,
        storageMode,
        loginSlug,
        token,
        setSession,
        setLoginSlug,
        setPageAccess,
        canAccessPage,
        refreshStatus,
        logout,
        authHeaders,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
