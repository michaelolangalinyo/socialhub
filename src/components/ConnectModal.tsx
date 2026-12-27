import { useState } from 'react';
import { X, ShieldCheck, ExternalLink, Loader2 } from 'lucide-react';
import { getPlatform } from '@/lib/platforms';
import { connectGithub } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { PlatformIcon } from '@/components/PlatformIcon';
import { useAuth } from '@/context/AuthContext';
import type { PlatformId } from '@/types';

interface Props {
  platform: PlatformId;
  onClose: () => void;
}

export function ConnectModal({ platform, onClose }: Props) {
  const def = getPlatform(platform);
  const { refreshAccounts, pushNotification, session } = useAuth();
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGithubConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await connectGithub(token.trim());
      await refreshAccounts();
      await pushNotification({
        title: `GitHub connected as @${res.handle}`,
        body: 'Your GitHub workspace is now live.',
        kind: 'success',
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not connect this account.');
    } finally {
      setBusy(false);
    }
  };

  const startServerOauth = () => {
    // The server-side OAuth proxy requires this platform's credentials to be
    // configured on the SocialHub server. Until then, surface the requirement.
    setError(
      `${def.name} requires developer API credentials that only you can create (see the steps below). Once configured, this button completes the official OAuth sign-in.`
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-gray-700 dark:bg-gray-900">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span
              className="flex h-11 w-11 items-center justify-center rounded-xl"
              style={{ backgroundColor: `${def.color}1a`, color: def.color }}
            >
              <PlatformIcon platform={platform} className="h-6 w-6" />
            </span>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Connect {def.name}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {def.oauthType === 'token'
                  ? 'Official API token connection'
                  : def.oauthType === 'server'
                    ? 'Official OAuth connection'
                    : 'Integration unavailable'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-white"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div className="flex gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
            <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <span>
              SocialHub never asks for your {def.name} password. Connections use official
              OAuth sign-in or an API token you create on the platform.
            </span>
          </div>

          {def.oauthType === 'token' && (
            <form onSubmit={handleGithubConnect} className="space-y-3">
              <label htmlFor="gh-token" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                GitHub Personal Access Token
              </label>
              <input
                id="gh-token"
                type="password"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="ghp_…"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 font-mono text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                The token is validated with the GitHub API, then stored server-side and never
                exposed to the browser again.
              </p>
              {error && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={busy || !session}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-gray-900 py-2.5 font-medium text-white transition hover:bg-gray-800 disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-100"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {busy ? 'Validating with GitHub…' : 'Connect GitHub'}
              </button>
            </form>
          )}

          {def.oauthType === 'server' && (
            <div className="space-y-3">
              <button
                onClick={startServerOauth}
                className="w-full rounded-lg bg-blue-600 py-2.5 font-medium text-white transition hover:bg-blue-500"
              >
                Continue with {def.name} OAuth
              </button>
              <p className="text-xs text-gray-500 dark:text-gray-400">{def.setupInstructions}</p>
              {error && (
                <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                  {error}
                </p>
              )}
            </div>
          )}

          {def.oauthType === 'unavailable' && (
            <div className="space-y-3">
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                {def.setupInstructions}
              </p>
              <a
                href={def.docsUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1.5 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                View {def.name} developer requirements <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}

          <a
            href={def.docsUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            Official {def.name} API documentation <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
