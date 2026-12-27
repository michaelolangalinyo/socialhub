/*
# Unique constraint for platform account upserts

1. Purpose
   The platform-connection edge function saves a connected account with an
   upsert keyed on (user_id, platform, provider_account_id), so reconnecting the
   same provider account updates the existing row instead of duplicating it.
   That requires a unique index on those three columns. Users can still connect
   MULTIPLE accounts on the same platform, as long as they are different
   provider accounts (e.g. two different GitHub users).

2. Modified Tables
   - `platform_accounts`: adds unique index `platform_accounts_user_provider_key`
     on (user_id, platform, provider_account_id).

3. Security
   - None changed; this only adds an integrity constraint.
*/

CREATE UNIQUE INDEX IF NOT EXISTS platform_accounts_user_provider_key
  ON public.platform_accounts (user_id, platform, provider_account_id);
