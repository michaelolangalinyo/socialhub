/*
# OAuth state table + token column protection

1. Purpose
   Support the server-side OAuth authorization-code flow and keep access/refresh
   tokens unreachable from the browser.

2. New Tables
   - `oauth_states`: one row per started OAuth flow.
     - `state` random value tying the browser round-trip to the signed-in user
     - `platform`, `user_id`, `redirect_uri`, `code_verifier` (PKCE when used)
     - `used` flag so a state can only complete once
   No RLS policies for regular roles: only edge functions (service_role) read/write it.

3. Modified Tables
   - `platform_accounts`: replaced the table-level SELECT grant with a column-level
     grant that EXCLUDES `access_token` and `refresh_token`. The browser can read
     connection metadata (handle, status, expiry, scopes) but never tokens.
     Added DELETE so users can disconnect (rows are owner-scoped by RLS).

4. Security
   - RLS enabled on `oauth_states`; no grants to anon/authenticated (service_role only).
   - platform_accounts: authenticated SELECT restricted to safe columns; DELETE granted.
*/

CREATE TABLE IF NOT EXISTS public.oauth_states (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  state text NOT NULL UNIQUE,
  platform text NOT NULL,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  redirect_uri text NOT NULL,
  code_verifier text,
  used boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.oauth_states ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON public.oauth_states TO service_role;

-- Tighten platform_accounts: no token columns for the browser client.
REVOKE SELECT ON public.platform_accounts FROM authenticated;

GRANT SELECT (id, user_id, platform, status, provider_account_handle, provider_account_name,
  provider_account_avatar, provider_account_id, token_expires_at, granted_scopes,
  created_at, updated_at)
ON public.platform_accounts TO authenticated;

GRANT DELETE ON public.platform_accounts TO authenticated;
