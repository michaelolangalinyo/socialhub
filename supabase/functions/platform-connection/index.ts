import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization') ?? '';
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return json({ error: 'Unauthorized' }, 401);
    }

    const { action } = await req.json();
    if (action !== 'github_validate_token') {
      return json({ error: 'Unknown action' }, 400);
    }

    const { token } = await req.json();
    if (!token || typeof token !== 'string' || token.length < 20) {
      return json({ error: 'A GitHub personal access token is required' }, 400);
    }

    const ghResponse = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'SocialHub',
      },
    });

    if (!ghResponse.ok) {
      return json({ error: 'GitHub rejected this token. Double-check it and try again.' }, 401);
    }

    const ghUser = await ghResponse.json();

    // Token columns are not writable through the user's role, so the upsert
    // runs as service_role after the caller's identity has been verified above.
    const admin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const upsert = await admin
      .from('platform_accounts')
      .upsert(
        {
          user_id: user.id,
          platform: 'github',
          status: 'connected',
          provider_account_handle: ghUser.login,
          provider_account_name: ghUser.name,
          provider_account_avatar: ghUser.avatar_url,
          provider_account_id: String(ghUser.id),
          access_token: token,
          granted_scopes: ghResponse.headers.get('x-oauth-scopes') || 'repo, read:user',
          token_expires_at: null,
        },
        { onConflict: 'user_id,platform,provider_account_id' }
      )
      .select();

    if (upsert.error) {
      return json({ error: `Could not save the connection: ${upsert.error.message}` }, 500);
    }

    return json({
      handle: ghUser.login,
      name: ghUser.name,
      avatar: ghUser.avatar_url,
    });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Unexpected error' }, 500);
  }
});
