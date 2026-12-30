import { describe, expect, it, beforeAll } from 'vitest';
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from './db/schema';
import { createComment, listComments } from './comments';
import { getUserStackMap, removeUserStackEntry, upsertUserStackEntry } from './my-stack';

describe('comments and My Stack services', () => {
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
			CREATE TABLE stacks (
				id TEXT PRIMARY KEY,
				slug TEXT NOT NULL UNIQUE,
				name TEXT NOT NULL,
				purpose TEXT NOT NULL,
				description TEXT NOT NULL,
				tier TEXT NOT NULL DEFAULT 'community',
				forked_from_stack_id TEXT,
				substack_id TEXT,
				created_by_id TEXT,
				hardware_notes TEXT,
				install_compose TEXT,
				install_guide TEXT,
				recommend_count INTEGER NOT NULL DEFAULT 0,
				visibility_count INTEGER NOT NULL DEFAULT 0,
				love_count INTEGER NOT NULL DEFAULT 0,
				used_in_labs_count INTEGER NOT NULL DEFAULT 0,
				downloads_count INTEGER NOT NULL DEFAULT 0,
				status TEXT NOT NULL DEFAULT 'active',
				created_at INTEGER NOT NULL,
				updated_at INTEGER NOT NULL
			);
			CREATE TABLE comments (
				id TEXT PRIMARY KEY,
				target_type TEXT NOT NULL,
				target_id TEXT NOT NULL,
				parent_id TEXT,
				author_id TEXT NOT NULL,
				body TEXT NOT NULL,
				status TEXT NOT NULL DEFAULT 'active',
				created_at INTEGER NOT NULL,
				updated_at INTEGER NOT NULL
			);
			CREATE TABLE user_stack_entries (
				id TEXT PRIMARY KEY,
				user_id TEXT NOT NULL,
				project_id TEXT,
				stack_id TEXT,
				usage_status TEXT NOT NULL DEFAULT 'running',
				notes TEXT,
				hardware_context TEXT,
				created_at INTEGER NOT NULL,
				updated_at INTEGER NOT NULL
			);
		`);

		const now = new Date();
		await testDb.insert(schema.user).values({
			id: 'u1',
			name: 'Stephen',
			username: 'oslo',
			email: 'oslo@stacksapp.dev',
			createdAt: now,
			updatedAt: now
		});
		await testDb.insert(schema.substacks).values({
			id: 'sub1',
			slug: 'homelab',
			name: 'Homelab',
			description: 'Homelab',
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
		await testDb.insert(schema.stacks).values({
			id: 's1',
			slug: 'baseline',
			name: 'Baseline',
			purpose: 'Self-hosting baseline',
			description: 'Baseline stack',
			createdAt: now,
			updatedAt: now
		});
	});

	it('creates and lists comments for a project', async () => {
		const created = await createComment(testDb, {
			authorId: 'u1',
			targetType: 'project',
			targetId: 'p1',
			body: 'Runs rock-solid on Synology.'
		});
		expect(created).not.toBeNull();
		expect(created?.author.username).toBe('oslo');

		const list = await listComments(testDb, 'project', 'p1');
		expect(list).toHaveLength(1);
		expect(list[0].body).toBe('Runs rock-solid on Synology.');
	});

	it('adds, updates, and removes entries in My Stack', async () => {
		const added = await upsertUserStackEntry(testDb, {
			userId: 'u1',
			targetType: 'stack',
			targetId: 's1',
			usageStatus: 'running'
		});
		expect(added).toEqual({ saved: true, usageStatus: 'running' });

		let map = await getUserStackMap(testDb, 'u1');
		expect(map['stack:s1']).toBe('running');

		await upsertUserStackEntry(testDb, {
			userId: 'u1',
			targetType: 'stack',
			targetId: 's1',
			usageStatus: 'trying'
		});
		map = await getUserStackMap(testDb, 'u1');
		expect(map['stack:s1']).toBe('trying');

		const removed = await removeUserStackEntry(testDb, {
			userId: 'u1',
			targetType: 'stack',
			targetId: 's1'
		});
		expect(removed).toEqual({ removed: true });

		map = await getUserStackMap(testDb, 'u1');
		expect(map['stack:s1']).toBeUndefined();
	});
});
