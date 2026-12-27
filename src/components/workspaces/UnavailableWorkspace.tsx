import { ExternalLink } from 'lucide-react';
import { IntegrationUnavailable } from '@/components/workspaces/WorkspaceStates';
import { getPlatform } from '@/lib/platforms';
import { PlatformIcon } from '@/components/PlatformIcon';
import type { PlatformId } from '@/types';

export function UnavailableWorkspace({ platform }: { platform: PlatformId }) {
  const def = getPlatform(platform);
  return (
    <div className="px-4 py-6">
      <div className="mb-8 flex items-center justify-center gap-3">
        <span
          className="flex h-12 w-12 items-center justify-center rounded-2xl"
          style={{ backgroundColor: `${def.color}1a`, color: def.color }}
        >
          <PlatformIcon platform={platform} className="h-6 w-6" />
        </span>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">{def.name} workspace</h2>
      </div>
      <IntegrationUnavailable platform={platform} />
      <p className="mx-auto mt-4 max-w-md text-center text-xs text-gray-400">
        SocialHub only builds integrations on official APIs.{' '}
        <a
          href={def.docsUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-medium text-blue-500 hover:underline"
        >
          Review {def.name}'s developer platform <ExternalLink className="h-3 w-3" />
        </a>
      </p>
    </div>
  );
}
