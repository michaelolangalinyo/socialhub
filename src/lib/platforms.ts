import type { PlatformDef, PlatformId } from '@/types';

/**
 * The 12 supported platforms, in the exact fixed order required by SocialHub.
 * workspaceStatus honestly reflects what each integration can do today:
 *  - full:        data can be loaded with the credentials a user can obtain
 *  - partial:     data can be loaded once the user supplies their own API credentials
 *  - unavailable: no official consumer-facing API path exists; we do not fake it
 */
export const PLATFORMS: PlatformDef[] = [
  {
    id: 'tiktok',
    name: 'TikTok',
    color: '#000000',
    oauthType: 'server',
    scopes: 'user.info.basic user.info.stats video.list',
    docsUrl: 'https://developers.tiktok.com/doc/overview/',
    setupInstructions:
      'TikTok requires an approved developer app. Register at developers.tiktok.com, request user.info.basic plus user.info.stats and video.list scopes, then set TIKTOK_CLIENT_KEY and TIKTOK_CLIENT_SECRET.',
    workspaceStatus: 'partial',
    workspaceNote:
      'Profile, video list and basic stats come from the official TikTok Display API once approved credentials are configured.',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    color: '#e4405f',
    oauthType: 'server',
    scopes: 'instagram_basic instagram_content_publish pages_show_list',
    docsUrl: 'https://developers.facebook.com/docs/instagram-api',
    setupInstructions:
      'Instagram uses Meta Login. Create a Meta app with the Instagram Graph API product, an Instagram Business account, then set INSTAGRAM_APP_ID and INSTAGRAM_APP_SECRET.',
    workspaceStatus: 'partial',
    workspaceNote:
      'Profile, published media and insights come from the Instagram Graph API. Personal (non-business) accounts cannot use the Graph API — Meta requires a Business account.',
  },
  {
    id: 'threads',
    name: 'Threads',
    color: '#000000',
    oauthType: 'server',
    scopes: 'threads_basic threads_publishing',
    docsUrl: 'https://developers.facebook.com/docs/threads',
    setupInstructions:
      'Threads uses the Meta app you may already have created for Instagram. Add the Threads API use case, then the same INSTAGRAM_APP_ID/INSTAGRAM_APP_SECRET pair authorizes Threads.',
    workspaceStatus: 'partial',
    workspaceNote:
      'Profile and posts come from the official Threads API once the Meta app is configured.',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    color: '#1877f2',
    oauthType: 'server',
    scopes: 'pages_show_list pages_read_engagement pages_manage_posts',
    docsUrl: 'https://developers.facebook.com/docs/facebook-login',
    setupInstructions:
      'Facebook uses the same Meta app. Add the Facebook Login product plus the Pages permissions above, then set FACEBOOK_APP_ID and FACEBOOK_APP_SECRET.',
    workspaceStatus: 'partial',
    workspaceNote:
      'Pages, posts, comments and insights come from the Facebook Graph API.',
  },
  {
    id: 'messenger',
    name: 'Messenger',
    color: '#0084ff',
    oauthType: 'server',
    scopes: 'pages_messaging pages_manage_metadata',
    docsUrl: 'https://developers.facebook.com/docs/messenger-platform',
    setupInstructions:
      'Messenger access is tied to a Facebook Page. In your Meta app add the Messenger product, a webhook subscription, then set FACEBOOK_APP_ID and FACEBOOK_APP_SECRET (shared with Facebook).',
    workspaceStatus: 'partial',
    workspaceNote:
      'Page conversations are read through the Messenger Platform send/receive APIs.',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    color: '#ff0000',
    oauthType: 'server',
    scopes: 'youtube.readonly youtube.force-ssl',
    docsUrl: 'https://developers.google.com/youtube/v3',
    setupInstructions:
      'YouTube uses Google sign-in. In Google Cloud Console create a project, enable the YouTube Data API v3, configure an OAuth consent screen, then set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.',
    workspaceStatus: 'partial',
    workspaceNote:
      'Channel data, videos, comments and analytics come from the YouTube Data API v3.',
  },
  {
    id: 'x',
    name: 'X (Twitter)',
    color: '#000000',
    oauthType: 'server',
    scopes: 'tweet.read tweet.write users.read offline.access',
    docsUrl: 'https://developer.x.com/en/docs',
    setupInstructions:
      'X requires a developer account. Create a project and app at developer.x.com with OAuth 2.0, then set X_CLIENT_ID and X_CLIENT_SECRET.',
    workspaceStatus: 'partial',
    workspaceNote:
      'Profile, timeline, posting and engagement come from the official X API v2.',
  },
  {
    id: 'snapchat',
    name: 'Snapchat',
    color: '#fffc00',
    oauthType: 'unavailable',
    scopes: '',
    docsUrl: 'https://developers.snap.com/api',
    setupInstructions:
      'Snapchat\'s public APIs (Snap Kit) require an approved business application and are not available for general third-party dashboards. SocialHub does not simulate a Snapchat connection.',
    workspaceStatus: 'unavailable',
    workspaceNote:
      'No official consumer API path is available. When Snapchat approves an integration, SocialHub will surface it here — the connection screen links to Snap Kit for now.',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    color: '#0a66c2',
    oauthType: 'server',
    scopes: 'openid profile w_member_social',
    docsUrl: 'https://learn.microsoft.com/en-us/linkedin/',
    setupInstructions:
      'Create a LinkedIn app at developer.linkedin.com, request the "Sign In with LinkedIn using OpenID Connect" product, and for organization publishing the Community Management API access, then set LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET.',
    workspaceStatus: 'partial',
    workspaceNote:
      'Profile, organization pages, posting and analytics come from the LinkedIn Marketing/Members APIs.',
  },
  {
    id: 'reddit',
    name: 'Reddit',
    color: '#ff4500',
    oauthType: 'server',
    scopes: 'identity read mysubreddits submit',
    docsUrl: 'https://www.reddit.com/oauth/',
    setupInstructions:
      'Reddit requires a developer app. Create one at reddit.com/prefs/apps with a redirect URI equal to this app\'s OAuth callback, then set REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET for SocialHub.',
    workspaceStatus: 'partial',
    workspaceNote:
      'Subreddits, posts, comments and profile are read from the official Reddit OAuth API once the platform credentials are configured.',
  },
  {
    id: 'github',
    name: 'GitHub',
    color: '#24292f',
    oauthType: 'token',
    scopes: 'repo, read:user, notifications',
    docsUrl: 'https://github.com/settings/tokens',
    setupInstructions:
      'Connect with a GitHub Personal Access Token (an official GitHub credential — not your password). Create one at github.com/settings/tokens with the repo, read:user and notifications scopes, then paste it here. SocialHub validates it with the GitHub API before saving.',
    workspaceStatus: 'full',
    workspaceNote:
      'Repos, issues, pull requests, notifications and profile load live from the GitHub REST API.',
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    color: '#e60023',
    oauthType: 'server',
    scopes: 'boards:read pins:read user_accounts:read',
    docsUrl: 'https://developers.pinterest.com/docs/',
    setupInstructions:
      'Create a Pinterest app at developers.pinterest.com with a redirect URI matching this app, then set PINTEREST_APP_ID and PINTEREST_APP_SECRET.',
    workspaceStatus: 'partial',
    workspaceNote:
      'Boards, pins and account info come from the official Pinterest API v5.',
  },
];

export const PLATFORM_IDS: PlatformId[] = PLATFORMS.map((p) => p.id);

const byId = new Map(PLATFORMS.map((p) => [p.id, p]));

export function getPlatform(id: PlatformId): PlatformDef {
  const def = byId.get(id);
  if (!def) throw new Error(`Unknown platform: ${id}`);
  return def;
}
