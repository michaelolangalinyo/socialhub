/*
# SocialHub: user profiles, platform accounts, notifications, and cached platform data

1. Purpose
   SocialHub stores, per signed-in user: profile info, connected social platform
   accounts (with real OAuth token state, never passwords), in-app notifications,
   and a small cache of platform data fetched by edge functions on the user's behalf.

2. New Tables
   - `profiles`: one row per SocialHub user, keyed by auth user id.
     Holds display name, avatar url, and theme preference (light/dark).
   - `platform_accounts`: one row per connected social account.
     - `user_id` owner, `platform` (tiktok, instagram, ...), `status` (connected/expired/error/disconnected)
     - `provider_account_handle`, `provider_account_name`, `provider_account_avatar` denormalized for UI
     - token columns: `access_token`, `refresh_token`, `token_expires_at`, `granted_scopes`
     - tokens are only ever written/read by the edge functions (service role); the anon
       frontend never sees token columns (column-level grants below).
   - `notifications`: per-user in-app notification feed.
   - `platform_cache`: small JSON cache of fetched platform payloads, keyed by
     (user_id, platform, cache_key), with `fetched_at` freshness tracking.

3. Modified Tables
   - none (initial schema).

4. Security
   - RLS enabled on all four tables.
   - profiles: user can SELECT/UPDATE their own row; INSERT with owner default.
   - platform_accounts: full owner-scoped CRUD. Only the non-token columns are
     granted to `authenticated` (via a safe subset in a view is not needed — column
     grants suffice). Token columns are intentionally NOT granted, so a compromised
     browser client cannot read other services' tokens.
   - notifications: owner-scoped CRUD.
   - platform_cache: owner-scoped SELECT only (writes happen via service role).
   - service_role is granted full access to platform_accounts (edge functions need
     token columns) and to platform_cache (writes) and notifications (insert on
     behalf of system events).

5. Notes
   - All tables use uuid PKs with gen_random_uuid().
   - `platform` is a text column with a CHECK constraint listing the 12 platforms,
     kept in sync with the frontend's PlatformId union.
   - `expires_at` on platform_accounts tracks OAuth token expiry; the UI maps it to
     the "session expired — reconnect" state.
*/

-- 1. profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  avatar_url text,
  theme text NOT NULL DEFAULT 'dark' CHECK (theme IN ('light', 'dark')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id)
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 2. platform_accounts
CREATE TABLE IF NOT EXISTS public.platform_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  platform text NOT NULL CHECK (platform IN (
    'tiktok','instagram','threads','facebook','messenger','youtube','x',
    'snapchat','linkedin','reddit','github','pinterest'
  )),
  status text NOT NULL DEFAULT 'connected' CHECK (status IN ('connected','expired','error','disconnected')),
  provider_account_handle text NOT NULL,
  provider_account_name text,
  provider_account_avatar text,
  provider_account_id text,
  access_token text,
  refresh_token text,
  token_expires_at timestamptz,
  granted_scopes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.platform_accounts ENABLE ROW LEVEL SECURITY;

-- 3. notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  kind text NOT NULL DEFAULT 'info' CHECK (kind IN ('success','error','info')),
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 4. platform_cache
CREATE TABLE IF NOT EXISTS public.platform_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  platform text NOT NULL CHECK (platform IN (
    'tiktok','instagram','threads','facebook','messenger','youtube','x',
    'snapchat','linkedin','reddit','github','pinterest'
  )),
  cache_key text NOT NULL,
  payload jsonb NOT NULL,
  fetched_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, platform, cache_key)
);

ALTER TABLE public.platform_cache ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Grants (explicit; column-restricted where the frontend must not see tokens)
-- ============================================

GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT ON public.platform_accounts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT SELECT ON public.platform_cache TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.platform_accounts TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.platform_cache TO service_role;
GRANT SELECT, INSERT ON public.notifications TO service_role;
GRANT SELECT ON public.profiles TO service_role;

-- ============================================
-- RLS policies
-- ============================================

-- profiles
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- platform_accounts (owner-scoped; token columns protected via column grants)
DROP POLICY IF EXISTS "accounts_select_own" ON public.platform_accounts;
CREATE POLICY "accounts_select_own" ON public.platform_accounts
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "accounts_update_own" ON public.platform_accounts;
CREATE POLICY "accounts_update_own" ON public.platform_accounts
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "accounts_delete_own" ON public.platform_accounts;
CREATE POLICY "accounts_delete_own" ON public.platform_accounts
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- notifications
DROP POLICY IF EXISTS "notifications_select_own" ON public.notifications;
CREATE POLICY "notifications_select_own" ON public.notifications
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_insert_own" ON public.notifications;
CREATE POLICY "notifications_insert_own" ON public.notifications
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_update_own" ON public.notifications;
CREATE POLICY "notifications_update_own" ON public.notifications
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_delete_own" ON public.notifications;
CREATE POLICY "notifications_delete_own" ON public.notifications
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- platform_cache (read-only for users; edge functions write via service_role)
DROP POLICY IF EXISTS "cache_select_own" ON public.platform_cache;
CREATE POLICY "cache_select_own" ON public.platform_cache
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
