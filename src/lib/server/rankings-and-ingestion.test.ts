import { describe, expect, it, beforeAll } from 'vitest';
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from './db/schema';
import { ingestCandidates, parseDistroWatchHtml } from './ingestion';
import { getRankedStacks } from './rankings';

describe('Stacks rankings and multi-source ingestion', () => {
	const client = createClient({ url: ':memory:' });
	const testDb = drizzle(client, { schema });

	const now = new Date('2026-12-30T12:00:00Z');
	const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

	beforeAll(async () => {
		await client.executeMultiple(`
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
		`);

		await testDb.insert(schema.substacks).values([
			{
				id: 'sub_homelab',
				slug: 'homelab',
				name: 'Homelab',
				description: 'Homelab',
				createdAt: daysAgo(100)
			},
			{
				id: 'sub_distros',
				slug: 'linux-distros',
				name: 'Linux Distros',
				description: 'Linux Distros',
				createdAt: daysAgo(100)
			}
		]);

		await testDb.insert(schema.stacks).values([
			{
				id: 's_recent',
				slug: 'recent-hot',
				name: 'Recent Hot Stack',
				purpose: 'Hot in last 24h',
				description: 'Recent',
				tier: 'official',
				recommendCount: 10,
				visibilityCount: 25,
				loveCount: 15,
				usedInLabsCount: 5,
				downloadsCount: 120,
				createdAt: daysAgo(0.5),
				updatedAt: daysAgo(0.5)
			},
			{
				id: 's_old_giant',
				slug: 'all-time-giant',
				name: 'All-Time Giant Stack',
				purpose: 'Huge downloads 4 months ago',
				description: 'Giant',
				tier: 'official',
				recommendCount: 50,
				visibilityCount: 10,
				loveCount: 40,
				usedInLabsCount: 30,
				downloadsCount: 2500,
				createdAt: daysAgo(120),
				updatedAt: daysAgo(120)
			}
		]);
	});

	it('ranks stacks by time window and metric', async () => {
		const last24h = await getRankedStacks(testDb, {
			metric: 'trending',
			window: '24h',
			now
		});
		expect(last24h.map((s) => s.id)).toEqual(['s_recent']);

		const allTimeDownloaded = await getRankedStacks(testDb, {
			metric: 'downloaded',
			window: 'all',
			now
		});
		expect(allTimeDownloaded[0].id).toBe('s_old_giant');
	});

	it('parses DistroWatch Page Hit Ranking HTML and deduplicates on ingest', async () => {
		const sampleHtml = `
			<table>
				<tr><th class="phr1">1</th><td class="phr2"><a href="cachyos">CachyOS</a></td><td class="phr3">3420</td></tr>
				<tr><th class="phr1">2</th><td class="phr2"><a href="mint">Linux Mint</a></td><td class="phr3">2910</td></tr>
			</table>
		`;
		const parsed = parseDistroWatchHtml(sampleHtml, 10);
		expect(parsed).toHaveLength(2);
		expect(parsed[0].name).toBe('CachyOS');
		expect(parsed[0].externalRank).toBe(1);
		expect(parsed[0].externalScore).toBe(3420);
		expect(parsed[0].substackSlug).toBe('linux-distros');

		const firstRun = await ingestCandidates(testDb, parsed);
		expect(firstRun.inserted).toBe(2);

		const secondRun = await ingestCandidates(testDb, parsed);
		expect(secondRun.inserted).toBe(0);
		expect(secondRun.updated).toBe(2);
	});
});
