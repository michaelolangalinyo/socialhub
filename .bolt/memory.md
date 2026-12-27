# Project memory

## Product intent & audience

- **SocialHub**: all-in-one social media manager; switch between 12 platforms from one app without leaving it.
- Platforms, fixed order: TikTok, Instagram, Threads, Facebook, Messenger, YouTube, X, Snapchat, LinkedIn, Reddit, GitHub, Pinterest.
- Audience: users managing multiple social presences; commercial SaaS direction (subscriptions, future integrations).
- Must be a functional app, not a mockup: real integrations only; no fabricated feeds, stats, or successful auth; no iframes for platforms that prohibit embedding.

## Brand personality & voice

- Professional, trustworthy SaaS product; polished but not overcrowded.
- Honest about limitations: platforms without API access show clear explanations + alternatives (e.g. Snapchat → Snap Kit link) instead of fake data.

## Visual design & UX direction

- Premium dashboard layout: top sticky horizontal platform nav, workspace below, header with branding, search, notifications, profile menu, theme toggle.
- Nav: official-style logos + names, exact platform order, horizontal scroll with arrows, touch support, highlighted active platform, smooth switching animations.
- Tailwind CSS, Lucide icons for UI; inline SVG paths for the 12 platform logos.
- Light/dark themes (class-based dark mode); rounded corners, subtle shadows, smooth transitions.
- Responsive: desktop, tablet, mobile. Loading indicators, helpful errors, empty states for unconnected accounts.
- Shared workspace states: not-connected, unavailable, loading, error; multi-account switcher component.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript, Tailwind, Supabase (auth, DB, edge functions), `@/` path alias.
- Platform config centralized in a single data layer (12 definitions, exact order preserved — an early ordering bug was caught and fixed).
- GitHub is the only fully live integration: connection via official Personal Access Token (never passwords), validated server-side via edge function; live profile, repos, issues, PRs, notifications.
- Other 10 platforms: connection screens describe required developer credentials (e.g. Meta app, Google Cloud project); OAuth proxy edge function deferred until real credentials exist — workspaces light up when creds are supplied.
- Snapchat marked unavailable (no consumer API).
- Security: OAuth/token columns in `platform_accounts` are service-role only (no client access); token read/write in edge functions runs under service role after user verification; unique constraint on (user, platform, provider account) for multi-account upserts; separate OAuth flow-state table; edge function config format corrected during deploy.
- Never collect social passwords directly; only official OAuth/authorized integrations.

## Open questions & assumptions

- Which platforms the user will provision developer credentials/API keys for first (GitHub works now with zero setup; others await platform-supplied creds).
- Edge-function OAuth proxy is unimplemented until real client credentials exist per platform.
- Subscription/billing architecture planned but not yet built.