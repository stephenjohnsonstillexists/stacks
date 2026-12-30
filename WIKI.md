---
type: project
title: Stacks
folder: ~/Antigravity/Work/Stacks
conversations:
  - 93862b6f-2d90-47c4-abc2-8e01e8f4153b
status: active
updated: 2026-12-29
tags: [stacks, sveltekit, drizzle, sqlite, better-auth, docker, discovery, homelab]
---

# Stacks (`stacksapp.dev`)

| Field | Value |
| :--- | :--- |
| **Status** | Active (MVP scaffolded and verified) |
| **Primary Host(s)** | Local dev on `oslarchy`; Docker Compose target for `synoslo` / `oracle-vm2` |
| **Tech Stack** | SvelteKit 2 (Svelte 5), TypeScript, Tailwind CSS v4, Drizzle ORM, SQLite (`@libsql/client`), Better Auth, Docker Compose |
| **Key Paths** | `~/Antigravity/Work/Stacks/`, `AGENTS.md`, `.agents/skills/`, `docs/DATA_MODEL.md`, `src/lib/server/db/schema.ts` |
| **Endpoints / Entrypoints** | `npm run dev` (`:5173`), Docker Compose (`127.0.0.1:3000`), `/api/auth/[...all]` |
| **Conversation ID(s)** | `93862b6f-2d90-47c4-abc2-8e01e8f4153b` |

## Overview & Purpose
**Stacks** (`stacksapp.dev`) is an open-source, self-hostable, free-speech discovery and deployment platform for software, AI tools, and homelab systems. It centers on three core objects:
1. **Projects**: Individual tools with direct original-source links, creator credit, alternatives, forks, hardware compatibility notes, and auditable install guidance.
2. **Stacks**: Purpose-built, forkable collections of tools working together.
3. **The Stack**: Personal, searchable, browsable user profiles showing what real builders actually run.

It uses three separate voting signals (**I Recommend This**, **Increase Visibility**, **I Love This**) and three feeds (**AI Feed**, **People Feed**, **Hybrid Feed**), with zero paywalled features and a transparent moderation log limited strictly to spam, scams, malware, doxxing, and coordinated platform abuse.

## Architecture & Key Components
- **Project Rules & Custom Skills**:
  - `AGENTS.md`: Project system prompt and MVP guardrails.
  - `.agents/skills/stacks-design-system/SKILL.md`: Visual tokens, dark/pure-black theme architecture, card anatomy, and keyboard navigation baseline.
  - `.agents/skills/stacks-install-artifacts/SKILL.md`: Auditable install guidance templates (`Easy`, `Recommended`, `Secure`, `Manual`).
  - `.agents/skills/stacks-seed-ingestion/SKILL.md`: Attribution and seed normalization rules.
- **Database & Auth**:
  - `src/lib/server/db/schema.ts`: Drizzle SQLite schema covering Better Auth tables, `substacks`, `projects`, `project_alternatives`, `project_forks`, `stacks`, `stack_items`, `user_stack_entries`, `signals`, `comments`, `reports`, and `mod_logs`.
  - `src/lib/server/db/seed.ts`: Initial Substacks, curated Projects, purpose-built Stack, and founder "The Stack" profile.
  - `src/lib/server/auth.ts` & `src/hooks.server.ts`: Better Auth integration with SvelteKit.
- **UI & Deployment**:
  - `src/routes/+layout.svelte` & `src/routes/+page.svelte`: True dark + pure black toggle, Hybrid/AI/People feed tabs, Substack filter pills, 3-signal voting buttons, Purpose-Built Stacks, and Public Labs sidebar.
  - `Dockerfile` & `docker-compose.yml`: Single-container self-hosting with persistent `/data` SQLite volume.

## Configuration, Workflows & Keybindings
- Local setup:
  - `npm install`
  - `npm run db:push`
  - `npm run db:seed`
  - `npm run dev`
- Verification: `npm run check && npm run test && npm run build`
- Private operational files (`Cloudflare/`, `StacksBeginningConvo.md`, `.env`, `data/`) are excluded in `.gitignore`.

## Issues Resolved & Gotchas
- **Peer dependency alignment**: `better-auth@1.7.32` requires `drizzle-kit >= 0.31.4` and `drizzle-orm >= 0.45.2`; updated `package.json` accordingly.
- **Build-time auth secret check**: Better Auth threw when `BETTER_AUTH_SECRET` was unset during `vite build`; guarded build-time fallback using SvelteKit's `building` flag in `src/lib/server/auth.ts`.

## Verification & Current State
- `npm run db:push`: Passed (SQLite schema applied to `data/stacks.db`).
- `npm run db:seed`: Passed (founder profile, 6 Substacks, 9 Projects, Alternatives, Fork lineage, 1 Official Stack, and initial comment seeded).
- `npm run check`: Passed (0 errors, 0 warnings).
- `npm run test`: Passed (13/13 tests passing across schema, 3-signal voting, comments, My Stack, profile visibility, Theme Engine, Stack rankings, and DistroWatch/multi-source ingestion).
- `npm run build`: Passed (production Node adapter bundle built cleanly).
- Completed features:
  - Better Auth `/auth` sign-in/sign-up UI & session header
  - `/api/signals` toggle endpoint + vertically centered icon-only right-rail `<SignalBar>` with hover tooltips
  - `/api/comments` & `/api/my-stack` endpoints + `<CommentSection>`, `<AddToStackButton>`, and `<InstallTabs>` (`Easy` / `Recommended` / `Secure` / `Manual`)
  - Project detail pages (`/projects/[slug]`) with Alternatives, Fork lineage, Used-In-Stacks cross-links, and auditable install snippets
  - Purpose-Built Stack detail pages (`/stacks/[slug]`) with ordered components, roles, Compose/manual install artifacts, and discussion
  - Personal Stack profiles & editor: `/u/[username]` (visibility-enforced public/unlisted/private view with one-click selective import), `/my-stack` (profile/handle/bio/hardware/visibility editor + item status manager), `/people` (searchable public Stacks directory), and `/api/profile`
  - Theme Engine & Studio: 13 official presets (8 dark + 5 high-quality light: `Paper Light`, `Warm Ivory`, `Catppuccin Latte`, `Solarized Light`, `Nord Snow`), refined typography (`Inter`, `Plus Jakarta Sans`, `Space Grotesk`, `JetBrains Mono`), custom accent picker, density/radius controls, live Custom CSS editor, shareable Look JSON export/import, zero-FOUC persistence, slide-over drawer, and `/themes`
  - Social Discovery & Rankings: Hero pulse banner with **Surprise Me** & **+ Drop a Find** (`/submit` + `POST /api/projects`), sort lanes (`Rising`, `Most Loved`, `Recommended`, `Just Dropped`), deterministic `<AvatarBadge>`, inline **Latest Take** previews, **Top Ranked Stacks** right-sidebar widget (`TrendingStacks.svelte` + `GET /api/stacks/rankings`) with metric dropdown (`Trending Now`, `Most Popular`, `Most Downloaded`, `Most Loved`, `Most Recommended`) and timeframe dropdown (`24 Hours` through `All Time`), plus DistroWatch ranking badges on `Linux Distros`
  - Multi-Source AI Feed Ingestion (`src/lib/server/ingestion.ts`, `POST /api/ingest`, `npm run ingest`): pulls and deduplicates from GitHub Trending, Hacker News (Show HN), Reddit (`r/selfhosted`, `r/LocalLLaMA`), DistroWatch Page Hit Rankings, and a pluggable X feed adapter (`X_FEED_URLS`)
- Next steps: Run live `npm run ingest` pull (requires outbound network), add Create Community Stack form, public `/mod-log` transparency page, and push commits to GitHub.

## Related Pages
- `docs/DATA_MODEL.md`
- `docs/MVP_BACKLOG.md`
