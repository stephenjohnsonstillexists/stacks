import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { beforeEach, describe, expect, it } from 'vitest';
import * as schema from './db/schema';
import { checkRateLimit, resetRateLimits } from './rate-limit';
import { searchTools } from './search';

describe('rate limiter and agent search engine', () => {
	beforeEach(() => {
		resetRateLimits();
	});

	it('enforces sliding-window rate limits cleanly', () => {
		const t0 = 1_700_000_000_000;
		expect(checkRateLimit('user:1', 2, 10_000, t0).allowed).toBe(true);
		expect(checkRateLimit('user:1', 2, 10_000, t0 + 1000).allowed).toBe(true);
		const blocked = checkRateLimit('user:1', 2, 10_000, t0 + 2000);
		expect(blocked.allowed).toBe(false);
		expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

		// Allowed again after window expires
		expect(checkRateLimit('user:1', 2, 10_000, t0 + 11_000).allowed).toBe(true);
	});

	it('filters tools by query, platform, hardware, and builder co-usage', async () => {
		const client = createClient({ url: ':memory:' });
		await client.executeMultiple(`
			CREATE TABLE user (
				id TEXT PRIMARY KEY, name TEXT NOT NULL, username TEXT, email TEXT NOT NULL,
				email_verified INTEGER NOT NULL DEFAULT 0, image TEXT, bio TEXT, hardware_profile TEXT,
				stack_visibility TEXT NOT NULL DEFAULT 'public', role TEXT NOT NULL DEFAULT 'user',
				trust_score INTEGER NOT NULL DEFAULT 0, two_factor_enabled INTEGER DEFAULT 0, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
			);
			CREATE TABLE substacks (
				id TEXT PRIMARY KEY, slug TEXT NOT NULL, name TEXT NOT NULL, description TEXT NOT NULL,
				culture_notes TEXT, is_official INTEGER NOT NULL DEFAULT 1, created_by_id TEXT, created_at INTEGER NOT NULL
			);
			CREATE TABLE projects (
				id TEXT PRIMARY KEY, slug TEXT NOT NULL, name TEXT NOT NULL, tagline TEXT NOT NULL,
				description TEXT NOT NULL, source_url TEXT NOT NULL, homepage_url TEXT,
				creator_name TEXT NOT NULL, creator_url TEXT NOT NULL, claimed_by_user_id TEXT, substack_id TEXT NOT NULL,
				feed_source TEXT NOT NULL, source_origin TEXT NOT NULL DEFAULT 'community',
				external_score INTEGER NOT NULL DEFAULT 0, external_rank INTEGER, submitted_by_id TEXT,
				license TEXT, tags TEXT NOT NULL DEFAULT '[]', platforms TEXT NOT NULL DEFAULT '[]',
				hardware_notes TEXT, install_easy TEXT, install_recommended TEXT, install_secure TEXT,
				install_manual TEXT, recommend_count INTEGER NOT NULL DEFAULT 0,
				visibility_count INTEGER NOT NULL DEFAULT 0, love_count INTEGER NOT NULL DEFAULT 0,
				downloads_count INTEGER NOT NULL DEFAULT 0, comment_count INTEGER NOT NULL DEFAULT 0,
				status TEXT NOT NULL DEFAULT 'active', created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
			);
			CREATE TABLE user_stack_entries (
				id TEXT PRIMARY KEY, user_id TEXT NOT NULL, project_id TEXT, stack_id TEXT,
				usage_status TEXT NOT NULL DEFAULT 'running', notes TEXT, hardware_context TEXT,
				created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
			);
		`);

		const db = drizzle(client, { schema });
		const now = new Date();

		await db.insert(schema.user).values({
			id: 'u1',
			name: 'Stephen',
			username: 'oslo',
			email: 'oslo@example.com',
			emailVerified: true,
			stackVisibility: 'public',
			createdAt: now,
			updatedAt: now
		});

		await db.insert(schema.substacks).values({
			id: 'sub1',
			slug: 'local-inference',
			name: 'Local Inference',
			description: 'Local LLMs',
			createdAt: now
		});

		await db.insert(schema.projects).values([
			{
				id: 'p_hypr',
				slug: 'hyprland',
				name: 'Hyprland',
				tagline: 'Wayland compositor',
				description: 'Dynamic tiling Wayland compositor',
				sourceUrl: 'https://github.com/hyprwm/Hyprland',
				creatorName: 'hyprwm',
				creatorUrl: 'https://github.com/hyprwm',
				substackId: 'sub1',
				feedSource: 'people',
				platforms: JSON.stringify(['linux']),
				tags: JSON.stringify(['wayland']),
				hardwareNotes: 'Intel Arc and AMD GPUs',
				createdAt: now,
				updatedAt: now
			},
			{
				id: 'p_ollama',
				slug: 'ollama',
				name: 'Ollama',
				tagline: 'Run local LLMs',
				description: 'Local inference engine with Intel Arc Vulkan support',
				sourceUrl: 'https://github.com/ollama/ollama',
				creatorName: 'Ollama',
				creatorUrl: 'https://github.com/ollama',
				substackId: 'sub1',
				feedSource: 'people',
				platforms: JSON.stringify(['linux', 'macos']),
				tags: JSON.stringify(['local-ai', 'vulkan']),
				hardwareNotes: 'Intel Arc Vulkan and Apple Silicon',
				createdAt: now,
				updatedAt: now
			}
		]);

		await db.insert(schema.userStackEntries).values([
			{ id: 'e1', userId: 'u1', projectId: 'p_hypr', usageStatus: 'running', createdAt: now, updatedAt: now },
			{ id: 'e2', userId: 'u1', projectId: 'p_ollama', usageStatus: 'running', createdAt: now, updatedAt: now }
		]);

		const res = await searchTools(db, {
			query: 'local',
			platform: 'linux',
			hardware: 'intel',
			usedByBuildersRunning: 'hyprland'
		});

		expect(res.length).toBe(1);
		expect(res[0].slug).toBe('ollama');
	});
});
