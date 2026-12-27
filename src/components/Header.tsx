import { useState } from 'react';
import { Bell, Moon, Sun, Search, Settings as SettingsIcon, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface Props {
  query: string;
  onQueryChange: (q: string) => void;
  onOpenSettings: () => void;
}

export function Header({ query, onQueryChange, onOpenSettings }: Props) {
  const { sessionUser, theme, toggleTheme, notifications, markNotificationsRead, signOut } = useAuth();
  const [bellOpen, setBellOpen] = useState(false);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <header className="flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 shadow-md">
          <span className="text-lg font-bold text-white">S</span>
        </div>
        <span className="hidden text-lg font-bold tracking-tight text-gray-900 sm:block dark:text-white">
          SocialHub
        </span>
      </div>

      <div className="relative mx-auto w-full max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search platforms and settings…"
          className="w-full rounded-full border border-gray-200 bg-gray-50 py-2 pl-9 pr-4 text-sm text-gray-900 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-500/15 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:border-blue-500"
        />
      </div>

      <div className="flex items-center gap-1">
        <div className="relative">
          <button
            onClick={() => {
              setBellOpen((o) => !o);
              if (!bellOpen && unread > 0) void markNotificationsRead();
            }}
            className="relative rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            {unread > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {unread}
              </span>
            )}
          </button>
          {bellOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setBellOpen(false)} />
              <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800">
                <div className="border-b border-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-900 dark:border-gray-700 dark:text-white">
                  Notifications
                </div>
                {notifications.length === 0 ? (
                  <p className="px-4 py-6 text-center text-sm text-gray-500 dark:text-gray-400">
                    No notifications yet.
                  </p>
                ) : (
                  <ul className="max-h-80 overflow-y-auto">
                    {notifications.slice(0, 10).map((n) => (
                      <li key={n.id} className="border-b border-gray-50 px-4 py-3 last:border-0 dark:border-gray-700/50">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{n.title}</p>
                        <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{n.body}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>

        <button
          onClick={toggleTheme}
          className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        <button
          onClick={onOpenSettings}
          className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
          aria-label="Settings"
        >
          <SettingsIcon className="h-5 w-5" />
        </button>

        {sessionUser && (
          <div className="ml-1 hidden items-center gap-2 sm:flex">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-xs font-bold text-white"
              title={sessionUser.email}
            >
              {sessionUser.email.slice(0, 2).toUpperCase()}
            </div>
            <button
              onClick={() => void signOut()}
              className="rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
