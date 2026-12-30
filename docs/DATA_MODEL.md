# Stacks Core Data Model (MVP)

Designed for **SQLite (WAL + FTS5)** via **Drizzle ORM**, with clean foreign keys and portable column types so migrating to **PostgreSQL** later requires minimal schema changes.

## Entity Overview

### 1. Users & Auth (`users`, `sessions`, `accounts`, `verifications`)
Managed with **Better Auth** tables plus Stacks profile fields on `users`:
- `id` (text PK), `username` (text unique), `name` (text), `email` (text unique)
- `bio` (text), `hardwareProfile` (JSON text: CPU, GPU, RAM, OS, compositor)
- `stackVisibility` (`'private' | 'unlisted' | 'public'`, default `'public'`)
- `role` (`'user' | 'moderator' | 'admin'`, default `'user'`)
- `trustScore` (integer, default `0` - rewards quality human submissions and install notes)
- `createdAt`, `updatedAt`

### 2. Substacks (`substacks`)
Topic communities (the Stacks equivalent of subreddits, including a structured `linux-distros` Substack):
- `id` (text PK), `slug` (text unique), `name` (text), `description` (text)
- `cultureNotes` (text), `isOfficial` (boolean), `createdById` (FK -> `users.id`)
- `createdAt`

### 3. Projects (`projects`)
Individual tools, repos, apps, or utilities:
- `id` (text PK), `slug` (text unique), `name` (text), `tagline` (text - one-sentence "why it's cool")
- `description` (text - Markdown)
- `sourceUrl` (text - canonical repo/site), `homepageUrl` (text, optional)
- `creatorName` (text), `creatorUrl` (text)
- `claimedByUserId` (FK -> `users.id`, nullable - verified author)
- `feedSource` (`'ai' | 'people'`)
- `substackId` (FK -> `substacks.id`)
- `submittedById` (FK -> `users.id`, nullable for automated AI finds)
- `license` (text), `tags` (JSON array of strings)
- `hardwareNotes` (text), `platforms` (JSON array: `linux`, `macos`, `windows`, `docker`, `android`, `web`)
- `installEasy` (text), `installRecommended` (text), `installSecure` (text), `installManual` (text)
- Denormalized signal counters for fast feed sorting:
  - `recommendCount` (integer, default `0`)
  - `visibilityCount` (integer, default `0`)
  - `loveCount` (integer, default `0`)
  - `commentCount` (integer, default `0`)
- `status` (`'active' | 'removed'`, default `'active'`)
- `createdAt`, `updatedAt`

### 4. Alternatives & Forks (`project_alternatives`, `project_forks`)
- `project_alternatives`:
  - `id`, `projectId` (FK -> `projects.id`), `alternativeProjectId` (FK -> `projects.id`)
  - `reason` (text - e.g. "Lighter", "No Electron", "Wayland native")
  - `submittedById` (FK -> `users.id`), `upvotes` (integer, default `0`), `createdAt`
- `project_forks`:
  - `id`, `upstreamProjectId` (FK -> `projects.id`), `forkProjectId` (FK -> `projects.id`)
  - `forkType` (`'hard_fork' | 'continuation' | 'variant' | 'revival'`)
  - `summary` (text), `createdAt`

### 5. Purpose-Built Stacks (`stacks`, `stack_items`)
Curated or community collections of tools working together:
- `stacks`:
  - `id`, `slug` (unique), `name`, `purpose` (text), `description` (Markdown)
  - `tier` (`'community' | 'official'`, default `'community'`)
  - `forkedFromStackId` (FK -> `stacks.id`, nullable)
  - `substackId` (FK -> `substacks.id`, nullable)
  - `createdById` (FK -> `users.id`)
  - `hardwareNotes` (text), `installCompose` (text), `installGuide` (text)
  - `recommendCount`, `visibilityCount`, `loveCount`, `usedInLabsCount` (integers, default `0`)
  - `status` (`'active' | 'removed'`), `createdAt`, `updatedAt`
- `stack_items`:
  - `id`, `stackId` (FK -> `stacks.id`), `projectId` (FK -> `projects.id`)
  - `role` (text - e.g. "Reverse Proxy", "Media Server")
  - `sortOrder` (integer), `notes` (text)

### 6. "The Stack" Personal Profiles (`user_stack_entries`)
What a real person actually runs in their own setup:
- `id`, `userId` (FK -> `users.id`)
- `projectId` (FK -> `projects.id`, nullable), `stackId` (FK -> `stacks.id`, nullable)
- `usageStatus` (`'running' | 'trying' | 'saved' | 'retired'`, default `'running'`)
- `notes` (text - "why I chose this / gotchas")
- `hardwareContext` (text, optional)
- `createdAt`, `updatedAt`

### 7. Three-Signal Voting (`signals`)
Tracks **I Recommend This**, **Increase Visibility**, and **I Love This** independently for both Projects and Stacks:
- `id`, `userId` (FK -> `users.id`)
- `targetType` (`'project' | 'stack'`)
- `targetId` (text)
- `signalType` (`'recommend' | 'visibility' | 'love'`)
- `createdAt`
- Unique index on `(userId, targetType, targetId, signalType)`

### 8. Comments (`comments`)
- `id`, `targetType` (`'project' | 'stack'`), `targetId` (text)
- `parentId` (FK -> `comments.id`, nullable for nested replies)
- `authorId` (FK -> `users.id`), `body` (text - Markdown)
- `status` (`'active' | 'removed'`), `createdAt`, `updatedAt`

### 9. Transparent Moderation (`reports`, `mod_logs`)
- `reports`:
  - `id`, `reporterId` (FK -> `users.id`), `targetType`, `targetId`
  - `category` (`'spam' | 'scam' | 'malware' | 'doxxing' | 'harassment' | 'platform_abuse'`)
  - `details` (text), `status` (`'open' | 'resolved' | 'dismissed'`), `createdAt`
- `mod_logs` (publicly readable transparency log):
  - `id`, `moderatorId` (FK -> `users.id`), `action` (text), `targetType`, `targetId`
  - `reason` (text), `createdAt`

## Full-Text Search (MVP)
SQLite `FTS5` virtual tables (`projects_fts`, `stacks_fts`) synced on write, allowing fast keyword and tag search with near-zero RAM overhead. Can later be swapped to Meilisearch/Typesense or Postgres `pgvector` + `tsvector` without changing API contracts.
