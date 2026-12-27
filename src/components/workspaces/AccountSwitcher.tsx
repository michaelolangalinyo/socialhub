import { ChevronDown, Check, LogOut } from 'lucide-react';
import { useState } from 'react';
import { useAuth, type AccountRow } from '@/context/AuthContext';
import { getPlatform } from '@/lib/platforms';
import { PlatformIcon } from '@/components/PlatformIcon';
import type { PlatformId } from '@/types';

interface Props {
  platform: PlatformId;
}

export function AccountSwitcher({ platform }: Props) {
  const { accounts, getActiveAccount, setActiveAccount, disconnectAccount } = useAuth();
  const [open, setOpen] = useState(false);
  const active = getActiveAccount(platform);
  const platformAccounts = accounts.filter((a) => a.platform === platform && a.status !== 'disconnected');
  const def = getPlatform(platform);

  if (platformAccounts.length === 0) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full border border-gray-200 bg-white py-1.5 pl-1.5 pr-3 text-sm shadow-sm transition hover:shadow-md dark:border-gray-700 dark:bg-gray-900"
      >
        {active?.provider_account_avatar ? (
          <img src={active.provider_account_avatar} alt="" className="h-6 w-6 rounded-full" />
        ) : (
          <span
            className="flex h-6 w-6 items-center justify-center rounded-full"
            style={{ backgroundColor: `${def.color}1a`, color: def.color }}
          >
            <PlatformIcon platform={platform} className="h-3.5 w-3.5" />
          </span>
        )}
        <span className="max-w-32 truncate text-gray-900 dark:text-white">
          {active?.provider_account_handle ?? 'Select account'}
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800">
            <ul>
              {platformAccounts.map((a: AccountRow) => (
                <li key={a.id}>
                  <button
                    onClick={() => {
                      setActiveAccount(platform, a.id);
                      setOpen(false);
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2.5 text-left transition hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  >
                    {a.provider_account_avatar ? (
                      <img src={a.provider_account_avatar} alt="" className="h-7 w-7 rounded-full" />
                    ) : (
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-full"
                        style={{ backgroundColor: `${def.color}1a`, color: def.color }}
                      >
                        <PlatformIcon platform={platform} className="h-4 w-4" />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-gray-900 dark:text-white">
                        {a.provider_account_name || a.provider_account_handle}
                      </span>
                      <span className="block text-xs text-gray-400">
                        {a.status === 'connected' ? 'Connected' : a.status}
                      </span>
                    </span>
                    {active?.id === a.id && <Check className="h-4 w-4 flex-shrink-0 text-emerald-500" />}
                  </button>
                </li>
              ))}
            </ul>
            {active && (
              <button
                onClick={() => {
                  void disconnectAccount(active.id);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 border-t border-gray-100 px-3 py-2.5 text-sm text-red-600 transition hover:bg-red-50 dark:border-gray-700 dark:text-red-400 dark:hover:bg-red-950/40"
              >
                <LogOut className="h-4 w-4" /> Disconnect {active.provider_account_handle}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
