# Stacks MVP Backlog

## Phase 1: MVP (Zero-Budget, Self-Hostable Core Loop)
Goal: Run cleanly on laptop/NAS via Docker Compose and deliver the core loop (Discover -> Evaluate -> Install Guidance -> Build/Share "The Stack").

- [x] Project foundation: `AGENTS.md`, custom skills, `.gitignore`, `docs/DATA_MODEL.md`, `WIKI.md`
- [ ] SvelteKit 2 (Svelte 5) + TypeScript + Tailwind v4 + Drizzle (SQLite WAL) + Better Auth scaffold
- [ ] Docker Compose (`Dockerfile` + `docker-compose.yml`) with persistent `/data` SQLite volume
- [ ] Seed script: initial Substacks (including `linux-distros`), 20+ curated Projects, 5+ purpose-built Stacks, and founder "The Stack" profile
- [ ] Three-tab Feed UI: **AI Feed**, **People Feed**, **Hybrid Feed** + Substack filtering + FTS5 search
- [ ] Three-signal voting API & UI: **I Recommend This**, **Increase Visibility**, **I Love This**
- [ ] Project Detail page: original source button, creator credit, Alternatives, Forks, auditable Install Modes (`Easy` / `Recommended` / `Secure` / `Manual`), comments, "Add to My Stack"
- [ ] Purpose-Built Stack pages: component breakdown with roles, Compose/guide copy, "Used in X Stacks", fork/adopt actions
- [ ] "The Stack" personal profiles: browse/search public user stacks, edit own stack (private/unlisted/public), import items from other people's stacks
- [ ] Auth & Submissions: register/login, submit Project (People Feed), create Community Stack
- [ ] Narrow-rule moderation + public `/mod-log` transparency page
- [ ] Quiet "Support Stacks" page (footer/About link only)

## Phase 2: Power-User & AI-Age Upgrades (Still Free-Tier Friendly)
- [ ] Customizable keybind engine + command palette (`/`, `j`/`k`, `?`)
- [ ] Theme engine (True Dark, Pure Black, Light, custom CSS variables, shareable "Looks")
- [ ] Hardware profile editor + compatibility filtering ("Works on your setup")
- [ ] Creator "Claim this project" flow via GitHub OAuth + anonymous outbound click stats
- [ ] Voice comments + optional local Whisper transcription
- [ ] First-class MCP server so Antigravity, Claude Code, and Hermes can query Stacks natively
- [ ] Automated AI Feed ingestion workers (GitHub star velocity, releases, curated registries)

## Phase 3: Scale & Ecosystem
- [ ] Postgres + Meilisearch/pgvector migration option for high-traffic public instances
- [ ] Living Project Graph visualization (Alternatives + Forks + "Often installed together")
- [ ] Native screenshot/capture & in-app media/browser with external override controls
- [ ] PWA offline caching & mobile polish
