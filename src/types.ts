export type PlatformId =
  | 'tiktok'
  | 'instagram'
  | 'threads'
  | 'facebook'
  | 'messenger'
  | 'youtube'
  | 'x'
  | 'snapchat'
  | 'linkedin'
  | 'reddit'
  | 'github'
  | 'pinterest';

export type ConnectionStatus = 'connected' | 'expired' | 'disconnected' | 'error';

export type WorkspaceStatus = 'full' | 'partial' | 'unavailable';

export interface PlatformDef {
  id: PlatformId;
  name: string;
  color: string;
  oauthType: 'server' | 'token' | 'unavailable';
  scopes: string;
  docsUrl: string;
  setupInstructions: string;
  workspaceStatus: WorkspaceStatus;
  workspaceNote: string;
}

export interface PlatformAccount {
  id: string;
  platform: PlatformId;
  provider_account_handle: string;
  provider_account_name: string | null;
  provider_account_avatar: string | null;
  status: ConnectionStatus;
  expires_at: string | null;
  granted_scopes: string | null;
  created_at: string;
}

export interface SessionUser {
  id: string;
  email: string;
}

export type Theme = 'light' | 'dark';

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  kind: 'success' | 'error' | 'info';
  read: boolean;
  created_at: string;
}
