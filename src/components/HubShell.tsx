import { useState } from 'react';
import { PLATFORMS, getPlatform } from '@/lib/platforms';
import { PlatformNav } from '@/components/PlatformNav';
import { Header } from '@/components/Header';
import { ConnectModal } from '@/components/ConnectModal';
import { SettingsPage } from '@/components/SettingsPage';
import { GithubWorkspace } from '@/components/workspaces/GithubWorkspace';
import { CredentialPendingWorkspace } from '@/components/workspaces/CredentialPendingWorkspace';
import { UnavailableWorkspace } from '@/components/workspaces/UnavailableWorkspace';
import { NotConnected } from '@/components/workspaces/WorkspaceStates';
import { useAuth } from '@/context/AuthContext';
import type { PlatformId } from '@/types';

export function HubShell() {
  const { accounts } = useAuth();
  const [selected, setSelected] = useState<PlatformId>('tiktok');
  const [view, setView] = useState<'workspace' | 'settings'>('workspace');
  const [query, setQuery] = useState('');
  const [connectPlatform, setConnectPlatform] = useState<PlatformId | null>(null);

  const def = getPlatform(selected);
  const platformAccounts = accounts.filter(
    (a) => a.platform === selected && a.status !== 'disconnected'
  );
  const hasConnected = platformAccounts.length > 0;

  const visiblePlatforms = PLATFORMS.filter(
    (p) =>
      query.trim() === '' ||
      p.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-950">
      <Header
        query={query}
        onQueryChange={setQuery}
        onOpenSettings={() => setView(view === 'settings' ? 'workspace' : 'settings')}
      />

      {view === 'workspace' && (
        <PlatformNav selected={selected} onSelect={setSelected} accounts={accounts} />
      )}

      <main className="flex-1" key={selected + view}>
        {view === 'settings' ? (
          <SettingsPage onBack={() => setView('workspace')} />
        ) : visiblePlatforms.length === 0 ? (
          <p className="py-24 text-center text-sm text-gray-500">
            No platforms match “{query}”.
          </p>
        ) : def.workspaceStatus === 'unavailable' ? (
          <UnavailableWorkspace platform={selected} />
        ) : !hasConnected ? (
          <div className="py-16">
            <NotConnected platform={selected} onConnect={() => setConnectPlatform(selected)} />
          </div>
        ) : selected === 'github' ? (
          <GithubWorkspace platform={selected} onConnect={() => setConnectPlatform(selected)} />
        ) : (
          <CredentialPendingWorkspace
            platform={selected}
            onConnect={() => setConnectPlatform(selected)}
            connected={hasConnected}
          />
        )}
      </main>

      <footer className="border-t border-gray-200 py-4 text-center text-xs text-gray-400 dark:border-gray-800">
        SocialHub — one workspace for all your social platforms. Connected through official APIs only.
      </footer>

      {connectPlatform && (
        <ConnectModal platform={connectPlatform} onClose={() => setConnectPlatform(null)} />
      )}
    </div>
  );
}
