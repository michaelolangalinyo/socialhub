import { AwaitingCredentials } from '@/components/workspaces/WorkspaceStates';
import { AccountSwitcher } from '@/components/workspaces/AccountSwitcher';
import { getPlatform } from '@/lib/platforms';
import { PlatformIcon } from '@/components/PlatformIcon';
import type { PlatformId } from '@/types';

interface Props {
  platform: PlatformId;
  onConnect: () => void;
  connected: boolean;
}

/**
 * Workspace for platforms whose official OAuth flow requires developer
 * credentials the user must create on the platform first. Connected accounts
 * are stored and shown honestly; no feed or stats data is fabricated.
 */
export function CredentialPendingWorkspace({ platform, onConnect, connected }: Props) {
  const def = getPlatform(platform);
  return (
    <div className="px-4 py-6">
      {connected && (
        <div className="mx-auto mb-6 flex max-w-5xl justify-end">
          <AccountSwitcher platform={platform} />
        </div>
      )}
      <div className="mb-8 flex items-center justify-center gap-3">
        <span
          className="flex h-12 w-12 items-center justify-center rounded-2xl"
          style={{ backgroundColor: `${def.color}1a`, color: def.color }}
        >
          <PlatformIcon platform={platform} className="h-6 w-6" />
        </span>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">{def.name} workspace</h2>
      </div>
      <AwaitingCredentials platform={platform} onConnect={onConnect} />
    </div>
  );
}
