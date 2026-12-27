import { Loader2, AlertTriangle, Link2, Ban, RefreshCw } from 'lucide-react';
import { getPlatform } from '@/lib/platforms';
import { PlatformIcon } from '@/components/PlatformIcon';
import type { PlatformId } from '@/types';

export function WorkspaceLoading({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-gray-500 dark:text-gray-400">
      <Loader2 className="h-8 w-8 animate-spin" />
      <p className="mt-3 text-sm">{label}</p>
    </div>
  );
}

export function WorkspaceError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/40">
      <AlertTriangle className="mx-auto h-8 w-8 text-red-500" />
      <p className="mt-3 text-sm font-medium text-red-800 dark:text-red-300">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-500"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Try again
        </button>
      )}
    </div>
  );
}

export function NotConnected({
  platform,
  onConnect,
}: {
  platform: PlatformId;
  onConnect: () => void;
}) {
  const def = getPlatform(platform);
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <span
        className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl"
        style={{ backgroundColor: `${def.color}1a`, color: def.color }}
      >
        <PlatformIcon platform={platform} className="h-8 w-8" />
      </span>
      <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
        Connect your {def.name} account
      </h3>
      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
        {def.workspaceNote}
      </p>
      {def.workspaceStatus !== 'unavailable' && (
        <button
          onClick={onConnect}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500"
        >
          <Link2 className="h-4 w-4" /> Connect {def.name}
        </button>
      )}
    </div>
  );
}

export function IntegrationUnavailable({ platform }: { platform: PlatformId }) {
  const def = getPlatform(platform);
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center dark:border-amber-900 dark:bg-amber-950/30">
      <Ban className="mx-auto h-8 w-8 text-amber-500" />
      <h3 className="mt-4 text-lg font-semibold text-amber-900 dark:text-amber-300">
        {def.name} integration unavailable
      </h3>
      <p className="mt-2 text-sm text-amber-800/90 dark:text-amber-300/80">{def.workspaceNote}</p>
      <p className="mt-2 text-xs text-amber-700/80 dark:text-amber-400/70">
        {def.setupInstructions}
      </p>
    </div>
  );
}

export function AwaitingCredentials({
  platform,
  onConnect,
}: {
  platform: PlatformId;
  onConnect: () => void;
}) {
  const def = getPlatform(platform);
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-blue-200 bg-blue-50 p-8 text-center dark:border-blue-900 dark:bg-blue-950/30">
      <AlertTriangle className="mx-auto h-8 w-8 text-blue-500" />
      <h3 className="mt-4 text-lg font-semibold text-blue-900 dark:text-blue-300">
        {def.name} is connected — API access needs platform credentials
      </h3>
      <p className="mt-2 text-sm text-blue-800/90 dark:text-blue-300/80">{def.workspaceNote}</p>
      <p className="mt-3 rounded-lg bg-white/60 px-3 py-2 text-left text-xs text-blue-900/80 dark:bg-blue-950/40 dark:text-blue-200/80">
        {def.setupInstructions}
      </p>
      <button
        onClick={onConnect}
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500"
      >
        <Link2 className="h-4 w-4" /> Review connection
      </button>
    </div>
  );
}
