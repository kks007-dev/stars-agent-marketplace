# STARS Agent Marketplace

A free, open marketplace of specialized AI education agents from [STARS](https://starsportal.org). Every agent is a well-crafted prompt in a plain JSON file. Users can:

1. **Copy** the prompt in one click.
2. Follow **step-by-step setup guides** for Claude Projects, ChatGPT Custom GPTs, Gemini Gems, or any API/model.
3. **Download** it as `.md` or `.json`.
4. **Chat with it in the browser** after creating a free account (hosted chat).

Stack: Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Clerk v7, zod. Agents are static files, the site is built statically from them, and it **builds and runs with no environment variables**.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

Without any env vars you get browsing, search/filters, prompt copy, downloads, setup guides, the public API, and a friendly "sign-in not configured" notice on chat pages.

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build and server |
| `npm run validate` | Validate every `agents/*.json` (schema, unique slugs, age sanity, prompt length, child-safety rules, no personal-data asks) |
| `npm run coverage` | Print the age x subject x audience coverage matrix and top gaps |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |

## Environment variables

Copy `.env.example` to `.env.local`. All are optional.

| Variable | Needed for | Notes |
|---|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Accounts | Both must be set, or auth is fully disabled. In production they do nothing without `STARS_SHARED_LOGIN` |
| `STARS_SHARED_LOGIN` | Shared STARS login in production | `true` turns it on; also needs live Clerk keys and an HTTPS `NEXT_PUBLIC_SITE_URL` |
| `NEXT_PUBLIC_ORBIT_URL` | Orbit link in the header | Hidden when unset |
| `ANTHROPIC_API_KEY` | Hosted chat | Server-side only |
| `ANTHROPIC_MODEL` | Hosted chat | Default `claude-haiku-4-5-20251001` |
| `NEXT_PUBLIC_SITE_URL` | Sitemap, canonical URLs, API links | Default `http://localhost:3000` |
| `NEXT_PUBLIC_LANDING_URL` | `/donate` redirect and footer links | Default `https://starsportal.org`; donate goes to `${LANDING}/donate` |
| `NEXT_PUBLIC_REPO_URL` | "Source on GitHub" links | Hidden when unset |
| `CHAT_RATE_LIMIT_MAX`, `CHAT_RATE_LIMIT_WINDOW_SEC` | Hosted chat | Default 20 messages per 600 s per user |

## Shared STARS login

One STARS account can work on the Portal, Orbit and this site. It is off by default, and the catalog never requires an account.

1. Move the Portal to a Clerk **production** instance on `starsportal.org`. Test keys can't share sign-in between sites, and this site ignores them in production.
2. Host this site on a subdomain of `starsportal.org` and add it to that instance's subdomain allowlist.
3. Set the Portal's live Clerk keys, the exact HTTPS `NEXT_PUBLIC_SITE_URL`, and `STARS_SHARED_LOGIN=true`, then rebuild.
4. Check it with a test account: sign in on the Portal, open this site and confirm it shows you signed in, then sign out here and confirm the Portal signs you out.

Signing in doesn't turn on hosted chat. That stays off in production.

## Clerk setup (isolated local development only)

1. Create an application at [dashboard.clerk.com](https://dashboard.clerk.com); enable the sign-in methods you want (email, Google...).
2. Copy the publishable and secret keys into `.env.local`.
3. Under the Clerk dashboard's paths settings, use `/sign-in` and `/sign-up` (the app already passes these URLs to `ClerkProvider`).
4. Keep that test instance separate from production and do not add hosted domains for this catalog release.

How it is wired (adapted from `stars-portal-v3`, updated for Clerk v7 and Next 16):
- `app/layout.tsx` mounts `<ClerkProvider>` only when both keys exist.
- `proxy.ts` (Next 16's replacement for `middleware.ts`) runs `clerkMiddleware` and `auth.protect()` for `/chat/*` and `/api/chat`; with no keys it passes requests through.
- `app/sign-in/[[...sign-in]]` and `app/sign-up/[[...sign-up]]` render Clerk components, or a notice when unconfigured.
- Header uses `<Show when="signed-in">` / `<Show when="signed-out">`.
- `/api/chat` re-checks `auth()` server-side, so protection does not rely on the proxy alone.

**Child-safety note:** most sign-up flows expect users 13 or older. For under-13 agents the UI tells families that an adult should hold the account and sit with the child. Review COPPA/GDPR-K obligations before opening accounts to children.

## Hosted chat

`POST /api/chat` with `{ slug, messages }`:
- Requires a signed-in Clerk user (503 "not configured" without keys, 401 when signed out).
- The **system prompt is read server-side from `agents/<slug>.json`**; the client never supplies one.
- Limits: 2,000 chars per message, 30 messages, 20,000 total chars, 1,024 output tokens, 20 messages / 10 min per user.
- Calls the Anthropic Messages API via `fetch` with streaming and relays text deltas.
- **Production:** the rate limiter is in-memory (`lib/ratelimit.ts`) and per server instance. Swap it for Upstash Redis (`@upstash/ratelimit`) or a database counter before real traffic. Also add usage caps/billing alerts on your API key, and consider moderation on inputs.

## Public endpoints

| Path | Description |
|---|---|
| `/api/agents.json` | Full catalog (CORS open) |
| `/agents/<slug>.md` | Raw prompt as markdown with frontmatter (a rewrite to `/api/agents/<slug>/md`) |
| `/api/agents/<slug>/json`, `/md` | Downloads |
| `/sitemap.xml`, `/robots.txt` | SEO |

## Repository layout

```
agents/                 one JSON file per agent (source of truth)
app/                    routes: /, /agents, /agents/[slug], /chat/[slug], /setup, /submit, /about, /donate, api/*
components/             Header, Footer, AgentCard, AgentBrowser, SetupTabs, CopyButton, ChatClient
lib/schema.ts           zod schema + enums + age bands
lib/agents.ts           loader + markdown export
lib/guides.ts           setup guide content per platform
lib/ratelimit.ts        in-memory limiter (swap for Upstash)
scripts/                validate-agents.ts, coverage.ts
docs/                   AGENT_SPEC.md, DAILY_ROUTINE.md, BACKLOG.md, SOURCES.md
.github/workflows/      validate.yml (validate + lint + build on PRs)
proxy.ts                Clerk route protection (Next 16 "proxy")
```

## Deploy to Vercel

1. Push to GitHub and import the repo in Vercel (framework preset: Next.js; no special build settings).
2. Set `NEXT_PUBLIC_SITE_URL` to the confirmed HTTPS catalog origin. Do not add model-provider keys. Add Clerk keys only for the shared STARS login above.
3. Verify HTTPS/domain ownership and check a production-mode build before publishing the public catalog.

## Adding agents and the daily routine

Humans: see [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/AGENT_SPEC.md](docs/AGENT_SPEC.md); the `/submit` page shows a template.

Automation: [docs/DAILY_ROUTINE.md](docs/DAILY_ROUTINE.md) is a self-contained runbook. A fresh Claude Code session runs it daily: `npm run coverage` to find a gap, real-source research, one new agent file, `npm run validate && npm run build`, branch `daily/YYYY-MM-DD`, and a PR titled `Daily agent: <name>` for human review. `docs/BACKLOG.md` holds 60+ ideas. CI (`.github/workflows/validate.yml`) validates every PR.

## License

MIT. See [LICENSE](LICENSE). Agents are contributed under the same license.

## Safe public release

The production-mode build is a public prompt-text catalog. By default it does not use browser or server Clerk sessions. It never runs prompts or tools, accepts chat messages, or requires an account. An approved browser preview is sufficient to review catalog copy; no private credentials belong in that environment. To verify the release, start a local production build and run:

```
node scripts/catalog-smoke.mjs http://127.0.0.1:3000
```

For a build with the shared STARS login, add `--shared-login`.

Before turning on the shared login, first verify the Portal's production Clerk instance and HTTPS account origins. For verified sibling subdomains of the same production root, explicitly restrict the Frontend API to approved subdomains and configure exact HTTPS authorizedParties for server-side token origin verification. An unrelated preview or custom domain is not an authorized party; a different registrable domain needs the separate Clerk satellite setup, not relaxed cookie or redirect rules. Use a separate Clerk test app for a protected preview and only synthetic accounts. Test existing-account sign-in and sign-out across both apps before exposing any production account controls.

- https://clerk.com/docs/guides/development/deployment/production
- https://clerk.com/docs/guides/dashboard/dns-domains/subdomain-allowlist
- https://clerk.com/docs/guides/dashboard/dns-domains/satellite-domains

Hosted chat is disabled in production regardless of environment settings. Local sandbox experiments may explicitly opt in, using synthetic inputs only. Any future hosting needs a separately approved age/consent and retention policy, sandboxed tool execution, prompt reviews, and durable usage and spend limits.
