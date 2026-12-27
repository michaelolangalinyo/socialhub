import { supabase } from '@/lib/supabase';
import type { Session, User } from '@supabase/supabase-js';
import type { SessionUser, Theme } from '@/types';
import type { PlatformId } from '@/types';
import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';

export interface AccountRow {
  id: string;
  platform: PlatformId;
  status: 'connected' | 'expired' | 'error' | 'disconnected';
  provider_account_handle: string;
  provider_account_name: string | null;
  provider_account_avatar: string | null;
  provider_account_id: string | null;
  token_expires_at: string | null;
  granted_scopes: string | null;
  created_at: string;
  updated_at: string;
}

interface AuthContextValue {
  sessionUser: SessionUser | null;
  session: Session | null;
  loading: boolean;
  theme: Theme;
  toggleTheme: () => void;
  accounts: AccountRow[];
  accountsLoading: boolean;
  notifications: AppNotificationRow[];
  markNotificationsRead: () => Promise<void>;
  refreshAccounts: () => Promise<void>;
  pushNotification: (n: { title: string; body: string; kind: 'success' | 'error' | 'info' }) => Promise<void>;
  disconnectAccount: (id: string) => Promise<void>;
  setActiveAccount: (platform: PlatformId, id: string | null) => void;
  getActiveAccount: (platform: PlatformId) => AccountRow | null;
  signOut: () => Promise<void>;
}

interface AppNotificationRow {
  id: string;
  title: string;
  body: string;
  kind: 'success' | 'error' | 'info';
  read: boolean;
  created_at: string;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

function toSessionUser(user: User | null): SessionUser | null {
  if (!user) return null;
  return { id: user.id, email: user.email ?? '' };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [accounts, setAccounts] = useState<AccountRow[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(false);
  const [notifications, setNotifications] = useState<AppNotificationRow[]>([]);
  const [theme, setTheme] = useState<Theme>(() => {
    const stored = localStorage.getItem('socialhub-theme');
    return stored === 'light' || stored === 'dark' ? stored : 'dark';
  });
  const [activeAccounts, setActiveAccounts] = useState<Partial<Record<PlatformId, string>>>({});

  const refreshAccounts = useCallback(async () => {
    if (!session) {
      setAccounts([]);
      return;
    }
    setAccountsLoading(true);
    const { data, error } = await supabase
      .from('platform_accounts')
      .select('id, platform, status, provider_account_handle, provider_account_name, provider_account_avatar, provider_account_id, token_expires_at, granted_scopes, created_at, updated_at')
      .order('created_at', { ascending: true });
    if (!error && data) {
      setAccounts(data as AccountRow[]);
    }
    setAccountsLoading(false);
  }, [session]);

  const refreshNotifications = useCallback(async () => {
    if (!session) {
      setNotifications([]);
      return;
    }
    const { data, error } = await supabase
      .from('notifications')
      .select('id, title, body, kind, read, created_at')
      .order('created_at', { ascending: false })
      .limit(50);
    if (!error && data) setNotifications(data as AppNotificationRow[]);
  }, [session]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSessionUser(toSessionUser(data.session?.user ?? null));
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      setSessionUser(toSessionUser(nextSession?.user ?? null));
      if (event === 'SIGNED_OUT') {
        setAccounts([]);
        setNotifications([]);
      }
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return;
    (async () => {
      await refreshAccounts();
      await refreshNotifications();
      await supabase.from('profiles').upsert(
        { display_name: session.user.email?.split('@')[0] ?? '' },
        { onConflict: 'user_id' }
      );
    })();
  }, [session, refreshAccounts, refreshNotifications]);

  useEffect(() => {
    localStorage.setItem('socialhub-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  const markNotificationsRead = useCallback(async () => {
    const unread = notifications.filter((n) => !n.read);
    if (unread.length === 0) return;
    const ids = unread.map((n) => n.id);
    const { error } = await supabase.from('notifications').update({ read: true }).in('id', ids);
    if (!error) {
      setNotifications((prev) => prev.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n)));
    }
  }, [notifications]);

  const pushNotification = useCallback(
    async (n: { title: string; body: string; kind: 'success' | 'error' | 'info' }) => {
      if (!session) return;
      const { data, error } = await supabase
        .from('notifications')
        .insert(n)
        .select('id, title, body, kind, read, created_at')
        .maybeSingle();
      if (!error && data) {
        setNotifications((prev) => [data as AppNotificationRow, ...prev]);
      }
    },
    [session]
  );

  const disconnectAccount = useCallback(
    async (id: string) => {
      const { error } = await supabase.from('platform_accounts').delete().eq('id', id);
      if (!error) {
        setAccounts((prev) => prev.filter((a) => a.id !== id));
      }
    },
    []
  );

  const setActiveAccount = useCallback((platform: PlatformId, id: string | null) => {
    setActiveAccounts((prev) => ({ ...prev, [platform]: id ?? undefined }));
  }, []);

  const getActiveAccount = useCallback(
    (platform: PlatformId): AccountRow | null => {
      const platformAccounts = accounts.filter((a) => a.platform === platform && a.status !== 'disconnected');
      if (platformAccounts.length === 0) return null;
      const preferred = activeAccounts[platform];
      if (preferred) {
        const match = platformAccounts.find((a) => a.id === preferred);
        if (match) return match;
      }
      return platformAccounts.find((a) => a.status === 'connected') ?? platformAccounts[0];
    },
    [accounts, activeAccounts]
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setSessionUser(null);
    setAccounts([]);
    setNotifications([]);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        sessionUser,
        session,
        loading,
        theme,
        toggleTheme,
        accounts,
        accountsLoading,
        notifications,
        markNotificationsRead,
        refreshAccounts,
        pushNotification,
        disconnectAccount,
        setActiveAccount,
        getActiveAccount,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
