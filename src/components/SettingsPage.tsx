import { useState } from 'react';
import { ArrowLeft, CheckCircle2, XCircle, AlertTriangle, Plus, Trash2, RefreshCw } from 'lucide-react';
import { PLATFORMS, getPlatform } from '@/lib/platforms';
import { PlatformIcon } from '@/components/PlatformIcon';
import { ConnectModal } from '@/components/ConnectModal';
import { useAuth, type AccountRow } from '@/context/AuthContext';
import type { PlatformId } from '@/types';

interface Props {
  onBack: () => void;
}

function StatusBadge({ account }: { account: AccountRow }) {
  if (account.status === 'connected') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
        <CheckCircle2 className="h-3 w-3" /> Connected
      </span>
    );
  }
  if (account.status === 'expired') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
        <RefreshCw className="h-3 w-3" /> Expired — reconnect
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700 dark:bg-red-950/60 dark:text-red-400">
      <XCircle className="h-3 w-3" /> Error
    </span>
  );
}

export function SettingsPage({ onBack }: Props) {
  const { accounts, disconnectAccount } = useAuth();
  const [connectPlatform, setConnectPlatform] = useState<PlatformId | null>(null);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <button
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 transition hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" /> Back to workspace
      </button>

      <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
        Connected accounts
      </h1>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Manage your platform connections. Multiple accounts per platform are supported.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {PLATFORMS.map((def) => {
          const platformAccounts = accounts.filter(
            (a) => a.platform === def.id && a.status !== 'disconnected'
          );
          return (
            <div
              key={def.id}
              className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${def.color}1a`, color: def.color }}
                  >
                    <PlatformIcon platform={def.id} className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{def.name}</p>
                    <p className="text-xs text-gray-400">
                      {platformAccounts.length === 0
                        ? 'Not connected'
                        : `${platformAccounts.length} account${platformAccounts.length > 1 ? 's' : ''}`}
                    </p>
                  </div>
                </div>
                {def.workspaceStatus !== 'unavailable' ? (
                  <button
                    onClick={() => setConnectPlatform(def.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                  >
                    <Plus className="h-3.5 w-3.5" /> Connect
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-400 dark:bg-gray-800">
                    <AlertTriangle className="h-3.5 w-3.5" /> No API
                  </span>
                )}
              </div>

              {platformAccounts.length > 0 && (
                <ul className="mt-3 space-y-2 border-t border-gray-100 pt-3 dark:border-gray-800">
                  {platformAccounts.map((acct) => (
                    <li key={acct.id} className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm text-gray-900 dark:text-white">
                          {acct.provider_account_name || acct.provider_account_handle}
                        </p>
                        <div className="mt-0.5">
                          <StatusBadge account={acct} />
                        </div>
                      </div>
                      <button
                        onClick={() => void disconnectAccount(acct.id)}
                        className="rounded-lg p-1.5 text-gray-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50"
                        aria-label={`Disconnect ${acct.provider_account_handle}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      {connectPlatform && (
        <ConnectModal platform={connectPlatform} onClose={() => setConnectPlatform(null)} />
      )}
    </div>
  );
}
