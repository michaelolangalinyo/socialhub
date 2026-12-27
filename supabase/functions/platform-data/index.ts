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
    const url = new URL(req.url);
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

    const platform = url.searchParams.get('platform');
    const section = url.searchParams.get('section');

    if (platform !== 'github') {
      return json({ error: 'Unknown platform or unsupported integration' }, 400);
    }

    const accountField = section === 'notifications' ? 'notifications' : section;

    // The access token column is not readable through the user's role, so the
    // token lookup runs as service_role, scoped to the verified user.
    const admin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: accounts, error: acctErr } = await admin
      .from('platform_accounts')
      .select('id, status, provider_account_handle, access_token')
      .eq('user_id', user.id)
      .eq('platform', 'github')
      .eq('status', 'connected');

    if (acctErr) {
      return json({ error: `Could not find a connected GitHub account: ${acctErr.message}` }, 500);
    }
    if (!accounts || accounts.length === 0) {
      return json({ error: 'Connect your GitHub account first.' }, 400);
    }
    const account = accounts[0];
    const token = account.access_token;
    if (!token) {
      return json({ error: 'The stored GitHub token is missing. Reconnect the account.' }, 400);
    }

    const ghHeaders = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'SocialHub',
    };

    const gh = async (path: string) => {
      const res = await fetch(`https://api.github.com${path}`, { headers: ghHeaders });
      if (res.status === 401) {
        throw new Error('GitHub rejected the stored token. Reconnect your account.');
      }
      if (res.status === 403) {
        throw new Error('GitHub rate limit reached. Try again in a few minutes.');
      }
      if (!res.ok) {
        throw new Error(`GitHub API error on ${path} (${res.status})`);
      }
      return res.json();
    };

    if (section === 'profile') {
      const profile = await gh('/user');
      return json({ profile });
    }
    if (section === 'repos') {
      const repos = await gh('/user/repos?sort=pushed&per_page=30&affiliation=owner,collaborator');
      return json({ repos });
    }
    if (section === 'issues') {
      const issues = await gh('/issues?filter=assigned&state=all&per_page=30');
      return json({ issues });
    }
    if (section === 'pulls') {
      const pulls = await gh('/search/issues?q=is%3Apr+author%3A' + encodeURIComponent(account.provider_account_handle) + '&per_page=30');
      return json({ pulls });
    }
    if (section === 'notifications') {
      const notifications = await gh('/notifications?per_page=30');
      return json({ notifications });
    }

    return json({ error: 'Unknown section' }, 400);
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Unexpected error' }, 500);
  }
});
