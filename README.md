# Stacks (`stacksapp.dev`)

An open-source, self-hostable, free-speech discovery and deployment platform for software, AI tools, and homelab systems.

Find the coolest new tools, compare real alternatives and forks, inspect auditable install instructions, explore purpose-built **Stacks**, and browse what real builders actually run in **The Stack**.

## Core Concepts
- **Projects**: Uniform, creator-crediting tool pages with prominent direct links to original sources, alternatives, forks, and auditable install guidance (`Easy`, `Recommended`, `Secure`, or `Manual`).
- **Stacks**: Purpose-built, forkable collections of tools that work together (for example, Local AI Agent Platform, Media Automation, or Self-Hosting Baseline).
- **The Stack**: Personal, browsable, searchable user profiles showing what people actually run, with private, unlisted, or public visibility.
- **Three Feeds**: **AI Feed** (automated/agent-curated), **People Feed** (human submissions), and **Hybrid Feed**.
- **Three Independent Signals**: **I Recommend This**, **Increase Visibility**, and **I Love This** tracked separately instead of a single upvote.
- **Free Speech, Narrow Rules**: Moderation targets only spam, scams, malware, doxxing, and coordinated platform abuse, backed by a public moderation log.

## Tech Stack
- **App**: SvelteKit 2 (Svelte 5) + TypeScript
- **Database**: SQLite (WAL + FTS5) via Drizzle ORM (Postgres-ready schema)
- **Auth**: Better Auth
- **Styling**: Tailwind CSS v4 + CSS custom properties (theme-ready)
- **Deployment**: Docker Compose

## Quick Start (Local Development)

```bash
npm install
cp .env.example .env
npm run db:push
npm run db:seed
npm run dev
```

## Self-Hosting with Docker Compose

```bash
cp .env.example .env
docker compose up -d --build
```

## Project Documentation
- [AGENTS.md](AGENTS.md) - Project system prompt and guardrails
- [docs/DATA_MODEL.md](docs/DATA_MODEL.md) - Database schema and FTS5 design
- [docs/MVP_BACKLOG.md](docs/MVP_BACKLOG.md) - Phased roadmap

## License
MIT
