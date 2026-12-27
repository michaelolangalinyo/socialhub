import type { PlatformId } from '@/types';
import type { AccountRow } from '@/context/AuthContext';

export class EdgeError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function functionUrl(name: string): string {
  return `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${name}`;
}

async function call<T>(name: string, init: RequestInit): Promise<T> {
  const res = await fetch(functionUrl(name), {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      ...init.headers,
    },
  });
  if (!res.ok) {
    let message = `Request failed with status ${res.status}`;
    try {
      const body = await res.json();
      if (body && typeof body === 'object' && 'error' in body && typeof body.error === 'string') {
        message = body.error;
      }
    } catch {
      // fall through with generic message
    }
    throw new EdgeError(message, res.status);
  }
  return (await res.json()) as T;
}

export interface GithubConnectResponse {
  handle: string;
  name: string | null;
  avatar: string | null;
}

export async function connectGithub(token: string): Promise<GithubConnectResponse> {
  return call<GithubConnectResponse>('platform-connection', {
    method: 'POST',
    body: JSON.stringify({ action: 'github_validate_token', token }),
  });
}

export async function fetchGithubSection(section: string): Promise<unknown> {
  const res = await fetch(
    functionUrl('platform-data') + `?platform=github&section=${encodeURIComponent(section)}`,
    {
      headers: {
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      },
    }
  );
  if (!res.ok) {
    let message = `Request failed with status ${res.status}`;
    try {
      const body = await res.json();
      if (body && typeof body === 'object' && 'error' in body && typeof body.error === 'string') {
        message = body.error;
      }
    } catch {
      // generic
    }
    throw new EdgeError(message, res.status);
  }
  return res.json();
}

export function isAccountUsable(account: AccountRow | null | undefined): boolean {
  if (!account) return false;
  if (account.status !== 'connected') return false;
  if (account.token_expires_at && new Date(account.token_expires_at).getTime() < Date.now()) {
    return false;
  }
  return true;
}

export function accountsForPlatform(accounts: AccountRow[], platform: PlatformId): AccountRow[] {
  return accounts.filter((a) => a.platform === platform && a.status !== 'disconnected');
}
