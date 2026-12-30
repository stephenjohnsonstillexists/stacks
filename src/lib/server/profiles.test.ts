import { describe, expect, it, beforeAll } from 'vitest';
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from './db/schema';
import {
	getProfileByUsername,
	listPublicProfiles,
	updateUserProfile
} from './profiles';

describe('user stack profiles and visibility rules', () => {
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
		await testDb.insert(schema.user).values([
			{
				id: 'u_pub',
				name: 'Public Builder',
				username: 'pubbuilder',
				email: 'pub@stacksapp.dev',
				stackVisibility: 'public',
				createdAt: now,
				updatedAt: now
			},
			{
				id: 'u_priv',
				name: 'Private Builder',
				username: 'privbuilder',
				email: 'priv@stacksapp.dev',
				stackVisibility: 'private',
				createdAt: now,
				updatedAt: now
			},
			{
				id: 'u_unlisted',
				name: 'Unlisted Builder',
				username: 'unlistedbuilder',
				email: 'unlisted@stacksapp.dev',
				stackVisibility: 'unlisted',
				createdAt: now,
				updatedAt: now
			}
		]);
	});

	it('enforces public, unlisted, and private visibility', async () => {
		const pub = await getProfileByUsername(testDb, 'pubbuilder', null);
		expect(pub?.user.username).toBe('pubbuilder');

		const unlisted = await getProfileByUsername(testDb, 'unlistedbuilder', null);
		expect(unlisted?.user.username).toBe('unlistedbuilder');

		const privAsAnon = await getProfileByUsername(testDb, 'privbuilder', null);
		expect(privAsAnon).toBeNull();

		const privAsOwner = await getProfileByUsername(testDb, 'privbuilder', 'u_priv');
		expect(privAsOwner?.user.username).toBe('privbuilder');

		const directory = await listPublicProfiles(testDb);
		expect(directory.map((d) => d.username)).toEqual(['pubbuilder']);
	});

	it('validates handles and prevents duplicates on profile update', async () => {
		const badHandle = await updateUserProfile(testDb, 'u_pub', { username: 'bad handle!' });
		expect(badHandle.ok).toBe(false);

		const duplicate = await updateUserProfile(testDb, 'u_pub', { username: 'privbuilder' });
		expect(duplicate.ok).toBe(false);

		const updated = await updateUserProfile(testDb, 'u_pub', {
			bio: 'Running Omarchy + Synology',
			stackVisibility: 'unlisted'
		});
		expect(updated.ok).toBe(true);
	});
});
