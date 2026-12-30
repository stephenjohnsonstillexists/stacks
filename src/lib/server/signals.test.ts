import { describe, expect, it, beforeAll } from 'vitest';
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from './db/schema';
import { getUserSignals, toggleSignal } from './signals';

describe('3-signal voting service', () => {
	const client = createClient({ url: ':memory:' });
	const testDb = drizzle(client, { schema });

	beforeAll(async () => {
		await client.executeMultiple(`
			CREATE TABLE user (
				id TEXT PRIMARY KEY,
				name TEXT NOT NULL,
				username TEXT UNIQUE,
				email TEXT NOT NULL UNIQUE,
				email_verified INTEGER NOT NULL DEFAULT 0,
				image TEXT,
				bio TEXT,
				hardware_profile TEXT,
				stack_visibility TEXT NOT NULL DEFAULT 'public',
				role TEXT NOT NULL DEFAULT 'user',
				trust_score INTEGER NOT NULL DEFAULT 0,
				two_factor_enabled INTEGER DEFAULT 0,
				created_at INTEGER NOT NULL,
				updated_at INTEGER NOT NULL
			);
			CREATE TABLE substacks (
				id TEXT PRIMARY KEY,
				slug TEXT NOT NULL UNIQUE,
				name TEXT NOT NULL,
				description TEXT NOT NULL,
				culture_notes TEXT,
				is_official INTEGER NOT NULL DEFAULT 1,
				created_by_id TEXT,
				created_at INTEGER NOT NULL
			);
			CREATE TABLE projects (
				id TEXT PRIMARY KEY,
				slug TEXT NOT NULL UNIQUE,
				name TEXT NOT NULL,
				tagline TEXT NOT NULL,
				description TEXT NOT NULL,
				source_url TEXT NOT NULL,
				homepage_url TEXT,
				creator_name TEXT NOT NULL,
				creator_url TEXT NOT NULL,
				claimed_by_user_id TEXT,
				feed_source TEXT NOT NULL,
				source_origin TEXT NOT NULL DEFAULT 'community',
				external_score INTEGER NOT NULL DEFAULT 0,
				external_rank INTEGER,
				downloads_count INTEGER NOT NULL DEFAULT 0,
				substack_id TEXT NOT NULL,
				submitted_by_id TEXT,
				license TEXT,
				tags TEXT NOT NULL DEFAULT '[]',
				platforms TEXT NOT NULL DEFAULT '[]',
				hardware_notes TEXT,
				install_easy TEXT,
				install_recommended TEXT,
				install_secure TEXT,
				install_manual TEXT,
				recommend_count INTEGER NOT NULL DEFAULT 0,
				visibility_count INTEGER NOT NULL DEFAULT 0,
				love_count INTEGER NOT NULL DEFAULT 0,
				comment_count INTEGER NOT NULL DEFAULT 0,
				status TEXT NOT NULL DEFAULT 'active',
				created_at INTEGER NOT NULL,
				updated_at INTEGER NOT NULL
			);
			CREATE TABLE signals (
				id TEXT PRIMARY KEY,
				user_id TEXT NOT NULL,
				target_type TEXT NOT NULL,
				target_id TEXT NOT NULL,
				signal_type TEXT NOT NULL,
				created_at INTEGER NOT NULL
			);
			CREATE UNIQUE INDEX signals_unique_vote_idx ON signals (user_id, target_type, target_id, signal_type);
		`);

		const now = new Date();
		await testDb.insert(schema.user).values({
			id: 'u1',
			name: 'Tester',
			username: 'tester',
			email: 'tester@stacksapp.dev',
			createdAt: now,
			updatedAt: now
		});
		await testDb.insert(schema.substacks).values({
			id: 'sub1',
			slug: 'homelab',
			name: 'Homelab',
			description: 'Homelab tools',
			createdAt: now
		});
		await testDb.insert(schema.projects).values({
			id: 'p1',
			slug: 'caddy',
			name: 'Caddy',
			tagline: 'Fast reverse proxy',
			description: 'Reverse proxy',
			sourceUrl: 'https://github.com/caddyserver/caddy',
			creatorName: 'Caddy',
			creatorUrl: 'https://github.com/caddyserver',
			feedSource: 'people',
			substackId: 'sub1',
			createdAt: now,
			updatedAt: now
		});
	});

	it('tracks recommend, visibility, and love independently and toggles cleanly', async () => {
		const r1 = await toggleSignal(testDb, {
			userId: 'u1',
			targetType: 'project',
			targetId: 'p1',
			signalType: 'recommend'
		});
		expect(r1?.active).toBe(true);
		expect(r1?.counts).toEqual({ recommendCount: 1, visibilityCount: 0, loveCount: 0 });

		const r2 = await toggleSignal(testDb, {
			userId: 'u1',
			targetType: 'project',
			targetId: 'p1',
			signalType: 'love'
		});
		expect(r2?.active).toBe(true);
		expect(r2?.counts).toEqual({ recommendCount: 1, visibilityCount: 0, loveCount: 1 });

		const userMap = await getUserSignals(testDb, 'u1');
		expect(userMap['project:p1'].sort()).toEqual(['love', 'recommend']);

		// Toggle recommend back off without touching love
		const r3 = await toggleSignal(testDb, {
			userId: 'u1',
			targetType: 'project',
			targetId: 'p1',
			signalType: 'recommend'
		});
		expect(r3?.active).toBe(false);
		expect(r3?.counts).toEqual({ recommendCount: 0, visibilityCount: 0, loveCount: 1 });
	});

	it('returns null when target does not exist', async () => {
		const missing = await toggleSignal(testDb, {
			userId: 'u1',
			targetType: 'project',
			targetId: 'nonexistent',
			signalType: 'visibility'
		});
		expect(missing).toBeNull();
	});
});
