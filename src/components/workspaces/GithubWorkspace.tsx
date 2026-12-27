import { useEffect, useState } from 'react';
import {
  Star,
  GitFork,
  CircleDot,
  GitPullRequest,
  Bell,
  Book,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { fetchGithubSection, isAccountUsable } from '@/lib/api';
import {
  WorkspaceLoading,
  WorkspaceError,
  NotConnected,
} from '@/components/workspaces/WorkspaceStates';
import { useAuth } from '@/context/AuthContext';
import type { PlatformId } from '@/types';

interface GithubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  private: boolean;
  updated_at: string;
}

interface GithubIssue {
  id: number;
  title: string;
  html_url: string;
  number: number;
  state: string;
  repository_url: string;
  pull_request?: { url: string };
}

interface GithubNotification {
  id: string;
  subject: { title: string; type: string };
  repository: { full_name: string };
  updated_at: string;
}

interface GithubProfile {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  followers: number;
  following: number;
  public_repos: number;
  html_url: string;
}

export function GithubWorkspace({ platform, onConnect }: { platform: PlatformId; onConnect: () => void }) {
  const { accounts, getActiveAccount } = useAuth();
  const active = getActiveAccount(platform);
  const connected = isAccountUsable(active);

  const [section, setSection] = useState<'repos' | 'issues' | 'pulls' | 'notifications'>('repos');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [repos, setRepos] = useState<GithubRepo[]>([]);
  const [issues, setIssues] = useState<GithubIssue[]>([]);
  const [notifications, setNotifications] = useState<GithubNotification[]>([]);
  const [profile, setProfile] = useState<GithubProfile | null>(null);

  useEffect(() => {
    if (!connected) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const [profileRes, sectionRes] = await Promise.all([
          fetchGithubSection('profile'),
          fetchGithubSection(section),
        ]);
        if (cancelled) return;
        setProfile((profileRes as { profile: GithubProfile }).profile);
        if (section === 'repos') setRepos((sectionRes as { repos: GithubRepo[] }).repos);
        if (section === 'issues' || section === 'pulls') {
          const list = (sectionRes as { issues?: GithubIssue[]; pulls?: { items: GithubIssue[] } });
          if (section === 'issues') setIssues(list.issues ?? []);
          else setIssues(list.pulls?.items ?? []);
        }
        if (section === 'notifications') setNotifications((sectionRes as { notifications: GithubNotification[] }).notifications);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load data.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [connected, section, active?.id]);

  if (!accounts.length || !active) {
    return <NotConnected platform={platform} onConnect={onConnect} />;
  }

  if (!connected) {
    return (
      <NotConnected platform={platform} onConnect={onConnect} />
    );
  }

  const tabs = [
    { id: 'repos' as const, label: 'Repositories', icon: Book },
    { id: 'issues' as const, label: 'Issues', icon: CircleDot },
    { id: 'pulls' as const, label: 'Pull requests', icon: GitPullRequest },
    { id: 'notifications' as const, label: 'Notifications', icon: Bell },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6">
      {profile && (
        <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <img
            src={profile.avatar_url}
            alt={profile.login}
            className="h-16 w-16 rounded-full border-2 border-emerald-500"
          />
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-bold text-gray-900 dark:text-white">
              {profile.name || profile.login}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">@{profile.login}</p>
            {profile.bio && <p className="mt-1 truncate text-sm text-gray-600 dark:text-gray-300">{profile.bio}</p>}
          </div>
          <div className="flex gap-6 text-center">
            <div>
              <p className="text-lg font-bold text-gray-900 dark:text-white">{profile.followers}</p>
              <p className="text-xs text-gray-400">Followers</p>
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900 dark:text-white">{profile.public_repos}</p>
              <p className="text-xs text-gray-400">Repos</p>
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900 dark:text-white">{profile.following}</p>
              <p className="text-xs text-gray-400">Following</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-1 overflow-x-auto rounded-xl border border-gray-200 bg-white p-1 dark:border-gray-800 dark:bg-gray-900">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setSection(t.id)}
            className={`flex flex-shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
              section === t.id
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
            }`}
          >
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
        <button
          onClick={() => setSection(section)}
          className="ml-auto flex-shrink-0 rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 dark:hover:bg-gray-800"
          aria-label="Refresh"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading && <WorkspaceLoading label="Loading live data from GitHub…" />}
      {error && !loading && <WorkspaceError message={error} onRetry={() => setSection(section)} />}

      {!loading && !error && section === 'repos' && (
        <div className="grid gap-3 sm:grid-cols-2">
          {repos.length === 0 && (
            <p className="col-span-2 py-8 text-center text-sm text-gray-500">No repositories found.</p>
          )}
          {repos.map((repo) => (
            <a
              key={repo.id}
              href={repo.html_url}
              target="_blank"
              rel="noreferrer"
              className="group rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="truncate font-medium text-gray-900 dark:text-white">{repo.name}</p>
                {repo.private && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-950 dark:text-amber-400">
                    Private
                  </span>
                )}
              </div>
              <p className="mt-1 line-clamp-2 min-h-[2rem] text-xs text-gray-500 dark:text-gray-400">
                {repo.description || 'No description'}
              </p>
              <div className="mt-3 flex items-center gap-4 text-xs text-gray-400">
                {repo.language && <span>{repo.language}</span>}
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3.5 w-3.5" /> {repo.stargazers_count}
                </span>
                <span className="inline-flex items-center gap-1">
                  <GitFork className="h-3.5 w-3.5" /> {repo.forks_count}
                </span>
                <ExternalLink className="ml-auto h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
              </div>
            </a>
          ))}
        </div>
      )}

      {!loading && !error && (section === 'issues' || section === 'pulls') && (
        <div className="space-y-2">
          {issues.length === 0 && (
            <p className="py-8 text-center text-sm text-gray-500">
              Nothing here right now.
            </p>
          )}
          {issues.map((issue) => (
            <a
              key={issue.id}
              href={issue.html_url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
            >
              {issue.pull_request ? (
                <GitPullRequest className="h-4 w-4 flex-shrink-0 text-violet-500" />
              ) : (
                <CircleDot
                  className={`h-4 w-4 flex-shrink-0 ${
                    issue.state === 'open' ? 'text-emerald-500' : 'text-gray-400'
                  }`}
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                  {issue.title}
                </p>
                <p className="text-xs text-gray-400">
                  {issue.repository_url.replace('https://api.github.com/repos/', '')} #{issue.number}
                </p>
              </div>
            </a>
          ))}
        </div>
      )}

      {!loading && !error && section === 'notifications' && (
        <div className="space-y-2">
          {notifications.length === 0 && (
            <p className="py-8 text-center text-sm text-gray-500">You are all caught up.</p>
          )}
          {notifications.map((n) => (
            <div
              key={n.id}
              className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <Bell className="h-4 w-4 flex-shrink-0 text-blue-500" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                  {n.subject.title}
                </p>
                <p className="text-xs text-gray-400">{n.repository.full_name}</p>
              </div>
              <span className="flex-shrink-0 rounded bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                {n.subject.type}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
