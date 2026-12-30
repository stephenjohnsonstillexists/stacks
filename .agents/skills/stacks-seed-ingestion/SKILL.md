---
name: stacks-seed-ingestion
description: >-
  Workflow for normalizing, attributing, and seeding Projects, Stacks,
  Substacks, Alternatives, and Forks into Stacks. Use when populating seed data
  or building automated AI Feed ingestion pipelines.
---

# Stacks Seed & Ingestion Workflow

## Attribution & Source Integrity (Mandatory)
1. Every Project record must include:
   - `sourceUrl`: Canonical upstream repository or official website.
   - `creatorName` and `creatorUrl`: Direct credit to the author or organization.
   - `feedSource`: Explicitly `'ai'` (automated/agent-curated) or `'people'` (human-submitted).
   - `license`: SPDX identifier when known (e.g., `MIT`, `Apache-2.0`, `AGPL-3.0`).
2. Never present upstream work as created by Stacks.
3. Crypto tools are allowed only when they are genuine software/infrastructure tools (wallets, nodes, dev libraries, privacy tooling). Reject price talk, token promotion, or financial hype.

## Alternatives & Forks Normalization
- **Alternatives** (`project_alternatives`): Include a short, concrete differentiator note (e.g., "Pure Rust, 10x lower RAM", "No Electron", "Fully offline").
- **Forks** (`project_forks`): Classify clearly as `hard_fork`, `continuation`, `variant`, or `revival` with a concise summary of how it diverges from upstream.

## Purpose-Built Stacks
Every seeded Stack must define:
- Clear purpose statement
- Ordered components with explicit `role` labels (e.g., `Reverse Proxy`, `Indexer`, `LLM Runtime`)
- Suggested alternatives per component where relevant
- Hardware floor (RAM, CPU/GPU, OS/Docker)
- Auditable install guidance following `stacks-install-artifacts`
