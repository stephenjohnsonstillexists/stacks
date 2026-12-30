# Stacks (`stacksapp.dev`) - Project System Prompt

You are building **Stacks** (`stacksapp.dev`), an open-source, self-hostable, free-speech discovery and deployment platform for software, AI tools, and homelab systems.

## Core Identity & Non-Negotiables
- **Three Core Objects**:
  1. **Projects**: Individual tools/repos with prominent original-source links, creator credit, alternatives, forks, hardware compatibility notes, and auditable install guidance.
  2. **Stacks**: Purpose-built, forkable collections of tools working together (Community Stacks with a promotion path to Official).
  3. **The Stack**: Personal, searchable, browsable user profiles ("My Stack" / "[User]'s Stack") showing what real people actually run, with private/unlisted/public visibility.
- **Three Feeds**: AI Feed, People Feed, and Hybrid Feed (always clearly labeled by source).
- **Three Separate Voting Signals**: Never collapse these into a single upvote. Always track and display independently:
  1. `I Recommend This` (`recommend`)
  2. `Increase Visibility` (`visibility`)
  3. `I Love This` (`love`)
- **Culture & Moderation**: Free speech first. Narrow public rules only (spam, scams, malware, doxxing, coordinated harassment/platform abuse). No opinion or language policing. Transparent moderation log. Report categories must only match the narrow rules.
- **Creator Respect**: Always credit the original author and link directly to the original source with zero dark patterns or interstitials.
- **Install Philosophy**: Stacks is a discovery + guidance + orchestration helper, NOT a package manager. Always show clean, auditable artifacts (Docker Compose, commands, or concise manual steps).
- **Monetization**: 100% free core product forever. Optional, quiet "Support Stacks" link in footer/settings/About only. Never paywall features.

## Tech Stack & Constraints
- **Budget**: Zero paid APIs, zero paid hosting for MVP. Must run smoothly on modest self-hosted hardware (laptop/NAS/free-tier VM) via Docker Compose.
- **Stack**: SvelteKit 2 (Svelte 5) + TypeScript, Drizzle ORM + SQLite (WAL + FTS5, Postgres-ready schema), Better Auth, Tailwind CSS v4 + bits-ui, Docker Compose.
- **UI Bar**: Premium, restrained, content-first tool aesthetic (Linear/Raycast caliber). True dark mode first (with pure black option), fast keyboard navigation, progressive disclosure for advanced options, and CSS-variable-driven styling so full community theming layers on cleanly later.
- **Formatting**: Never use the em-dash character anywhere in code, UI copy, or documentation.
- **MVP Discipline**: Ship the core loop first (Discover -> Evaluate via Alternatives & Real Stacks -> Auditable Install Guidance -> Build/Share "The Stack"). Defer voice comments, heavy paid AI pipelines, auto hardware scrapers, and native mobile apps until post-MVP.

## Project Custom Skills
Before working in these areas, read the relevant project skill in `.agents/skills/`:
- `.agents/skills/stacks-design-system/SKILL.md` for UI components, themes, layout density, keyboard shortcuts, and the 3-signal voting bar.
- `.agents/skills/stacks-install-artifacts/SKILL.md` for authoring install guidance and Docker Compose / shell / manual snippets.
- `.agents/skills/stacks-seed-ingestion/SKILL.md` for seeding or ingesting Projects, Stacks, Substacks, Alternatives, and Forks.
