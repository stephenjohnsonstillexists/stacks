import { eq } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import * as schema from './db/schema';
import { projects, substacks } from './db/schema';

export type SourceOrigin = 'github' | 'hackernews' | 'reddit' | 'x' | 'distrowatch';

export interface IngestedCandidate {
	name: string;
	tagline: string;
	description: string;
	sourceUrl: string;
	homepageUrl?: string | null;
	creatorName: string;
	creatorUrl: string;
	sourceOrigin: SourceOrigin;
	substackSlug: string;
	license?: string | null;
	tags: string[];
	externalScore: number;
	externalRank?: number | null;
}

const USER_AGENT = 'StacksApp-Discovery/0.1 (+https://stacksapp.dev)';

function slugify(input: string): string {
	return input
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 60);
}

export function inferSubstackSlug(text: string, tags: string[] = []): string {
	const haystack = `${text} ${tags.join(' ')}`.toLowerCase();
	if (/\b(distro|linux mint|cachyos|fedora|ubuntu|arch linux|endeavouros|debian|nixos)\b/.test(haystack)) {
		return 'linux-distros';
	}
	if (/\b(agent|mcp|llm|ollama|inference|ai|whisper|rag|model)\b/.test(haystack)) {
		return 'agents';
	}
	if (/\b(wayland|hyprland|kde|gnome|terminal|wm|compositor|desktop)\b/.test(haystack)) {
		return 'desktop-linux';
	}
	if (/\b(voice|tts|stt|3d|three\.js|blender|video|audio|media)\b/.test(haystack)) {
		return 'voice-media';
	}
	if (/\b(cli|rust|zig|tiny|single-binary|utility|tui)\b/.test(haystack)) {
		return 'tiny-tools';
	}
	return 'homelab';
}

export async function fetchGitHubTrending(limit = 10): Promise<IngestedCandidate[]> {
	const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
	const url = `https://api.github.com/search/repositories?q=created:>${since}+stars:>100&sort=stars&order=desc&per_page=${limit}`;
	const headers: Record<string, string> = {
		'User-Agent': USER_AGENT,
		Accept: 'application/vnd.github+json'
	};
	if (process.env.GITHUB_TOKEN) {
		headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
	}

	const res = await fetch(url, { headers });
	if (!res.ok) return [];
	const data = (await res.json()) as {
		items?: Array<{
			name: string;
			full_name: string;
			description: string | null;
			html_url: string;
			homepage: string | null;
			stargazers_count: number;
			topics?: string[];
			license?: { spdx_id?: string | null } | null;
			owner?: { login?: string; html_url?: string } | null;
		}>;
	};

	return (data.items ?? []).map((repo) => {
		const tags = (repo.topics ?? []).slice(0, 5);
		const desc = repo.description?.trim() || `Trending open-source repository ${repo.full_name}.`;
		return {
			name: repo.name,
			tagline: desc.slice(0, 180),
			description: desc,
			sourceUrl: repo.html_url,
			homepageUrl: repo.homepage || null,
			creatorName: repo.owner?.login ?? repo.full_name.split('/')[0],
			creatorUrl: repo.owner?.html_url ?? repo.html_url,
			sourceOrigin: 'github',
			substackSlug: inferSubstackSlug(`${repo.name} ${desc}`, tags),
			license: repo.license?.spdx_id && repo.license.spdx_id !== 'NOASSERTION' ? repo.license.spdx_id : null,
			tags: tags.length > 0 ? tags : ['github-trending'],
			externalScore: repo.stargazers_count ?? 0
		};
	});
}

export async function fetchHackerNewsShowHN(limit = 10): Promise<IngestedCandidate[]> {
	const url = `https://hn.algolia.com/api/v1/search_by_date?tags=show_hn&numericFilters=points>25&hitsPerPage=${limit}`;
	const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
	if (!res.ok) return [];
	const data = (await res.json()) as {
		hits?: Array<{
			objectID: string;
			title?: string;
			url?: string | null;
			author?: string;
			points?: number;
		}>;
	};

	return (data.hits ?? [])
		.filter((hit) => Boolean(hit.url && hit.title))
		.map((hit) => {
			const cleanTitle = (hit.title ?? '').replace(/^Show HN:\s*/i, '').trim();
			const [namePart, ...rest] = cleanTitle.split(/\s[-:]\s/);
			const name = (namePart || cleanTitle).slice(0, 60).trim();
			const tagline = (rest.join(' - ') || cleanTitle).slice(0, 180).trim();
			return {
				name,
				tagline,
				description: `Spotted on Show HN (${hit.points ?? 0} points): ${cleanTitle}`,
				sourceUrl: hit.url!,
				creatorName: hit.author ?? 'HN Builder',
				creatorUrl: `https://news.ycombinator.com/user?id=${encodeURIComponent(hit.author ?? '')}`,
				sourceOrigin: 'hackernews',
				substackSlug: inferSubstackSlug(cleanTitle, ['show-hn']),
				tags: ['show-hn'],
				externalScore: hit.points ?? 0
			};
		});
}

export async function fetchRedditDiscoveries(
	subreddits = ['selfhosted', 'LocalLLaMA'],
	limitPerSub = 6
): Promise<IngestedCandidate[]> {
	const results: IngestedCandidate[] = [];

	for (const sub of subreddits) {
		try {
			const res = await fetch(
				`https://www.reddit.com/r/${sub}/top.json?t=week&limit=${limitPerSub}`,
				{ headers: { 'User-Agent': USER_AGENT } }
			);
			if (!res.ok) continue;
			const data = (await res.json()) as {
				data?: {
					children?: Array<{
						data?: {
							title?: string;
							url?: string;
							author?: string;
							score?: number;
							is_self?: boolean;
						};
					}>;
				};
			};

			for (const child of data.data?.children ?? []) {
				const post = child.data;
				if (!post?.url || !post.title || post.is_self) continue;
				if (/reddit\.com|redd\.it|imgur\.com/i.test(post.url)) continue;

				results.push({
					name: post.title.slice(0, 60).trim(),
					tagline: post.title.slice(0, 180).trim(),
					description: `Top discovery from r/${sub} (${post.score ?? 0} upvotes).`,
					sourceUrl: post.url,
					creatorName: post.author ? `u/${post.author}` : `r/${sub}`,
					creatorUrl: post.author
						? `https://www.reddit.com/user/${encodeURIComponent(post.author)}`
						: `https://www.reddit.com/r/${sub}`,
					sourceOrigin: 'reddit',
					substackSlug: inferSubstackSlug(post.title, [sub.toLowerCase()]),
					tags: [sub.toLowerCase()],
					externalScore: post.score ?? 0
				});
			}
		} catch {
			// Skip unreachable subreddit cleanly
		}
	}

	return results;
}

export function parseDistroWatchHtml(html: string, limit = 15): IngestedCandidate[] {
	// Parses DistroWatch Page Hit Ranking table rows:
	// <th class="phr1">1</th><td class="phr2"><a href="cachyos">CachyOS</a></td><td class="phr3" title="...">3210</td>
	const regex =
		/<th[^>]*class=["']phr1["'][^>]*>\s*(\d+)\s*<\/th>\s*<td[^>]*class=["']phr2["'][^>]*>\s*<a[^>]*href=["']([^"']+)["'][^>]*>([^<]+)<\/a>\s*<\/td>\s*<td[^>]*class=["']phr3["'][^>]*>\s*(\d+)/gi;
	const candidates: IngestedCandidate[] = [];
	let match: RegExpExecArray | null;

	while ((match = regex.exec(html)) !== null && candidates.length < limit) {
		const rank = parseInt(match[1], 10);
		const slug = match[2].replace(/^\/+/, '').trim();
		const name = match[3].trim();
		const hitsPerDay = parseInt(match[4], 10);
		if (!name || !slug) continue;

		candidates.push({
			name,
			tagline: `Ranked #${rank} on DistroWatch Page Hit Ranking (${hitsPerDay.toLocaleString()} hits/day).`,
			description: `${name} is currently ranked #${rank} on DistroWatch with ${hitsPerDay.toLocaleString()} average daily page hits.`,
			sourceUrl: `https://distrowatch.com/table.php?distribution=${encodeURIComponent(slug)}`,
			homepageUrl: `https://distrowatch.com/${encodeURIComponent(slug)}`,
			creatorName: `${name} Project`,
			creatorUrl: `https://distrowatch.com/${encodeURIComponent(slug)}`,
			sourceOrigin: 'distrowatch',
			substackSlug: 'linux-distros',
			tags: ['linux', 'distro', 'distrowatch'],
			externalScore: hitsPerDay,
			externalRank: rank
		});
	}

	return candidates;
}

export async function fetchDistroWatchRankings(limit = 15): Promise<IngestedCandidate[]> {
	try {
		const res = await fetch('https://distrowatch.com/', {
			headers: { 'User-Agent': USER_AGENT }
		});
		if (!res.ok) return [];
		const html = await res.text();
		return parseDistroWatchHtml(html, limit);
	} catch {
		return [];
	}
}

export async function fetchXFeedCandidates(limit = 10): Promise<IngestedCandidate[]> {
	// Zero-budget pluggable adapter: set X_FEED_URLS to comma-separated JSON/RSS bridge URLs
	const rawUrls = process.env.X_FEED_URLS?.trim();
	if (!rawUrls) return [];

	const results: IngestedCandidate[] = [];
	for (const feedUrl of rawUrls.split(',').map((u) => u.trim()).filter(Boolean)) {
		try {
			const res = await fetch(feedUrl, { headers: { 'User-Agent': USER_AGENT } });
			if (!res.ok) continue;
			const items = (await res.json()) as Array<{
				title?: string;
				text?: string;
				url?: string;
				author?: string;
				likes?: number;
			}>;
			for (const item of items.slice(0, limit)) {
				if (!item.url || (!item.title && !item.text)) continue;
				const text = (item.title || item.text || '').trim();
				results.push({
					name: text.slice(0, 60),
					tagline: text.slice(0, 180),
					description: `Spotted on X: ${text}`,
					sourceUrl: item.url,
					creatorName: item.author ? `@${item.author.replace(/^@/, '')}` : 'X Builder',
					creatorUrl: item.author
						? `https://x.com/${encodeURIComponent(item.author.replace(/^@/, ''))}`
						: item.url,
					sourceOrigin: 'x',
					substackSlug: inferSubstackSlug(text, ['x-discovery']),
					tags: ['x-discovery'],
					externalScore: item.likes ?? 0
				});
			}
		} catch {
			// Skip unreachable bridge cleanly
		}
	}
	return results.slice(0, limit);
}

export async function ingestCandidates(
	database: LibSQLDatabase<typeof schema>,
	candidates: IngestedCandidate[]
): Promise<{ inserted: number; updated: number; skipped: number }> {
	const allSubs = await database.select().from(substacks);
	const subBySlug = new Map(allSubs.map((s) => [s.slug, s.id]));
	const fallbackSubId = subBySlug.get('homelab') ?? allSubs[0]?.id;

	if (!fallbackSubId) {
		return { inserted: 0, updated: 0, skipped: candidates.length };
	}

	let inserted = 0;
	let updated = 0;
	let skipped = 0;

	for (const c of candidates) {
		const [existing] = await database
			.select({ id: projects.id, sourceOrigin: projects.sourceOrigin })
			.from(projects)
			.where(eq(projects.sourceUrl, c.sourceUrl))
			.limit(1);

		const now = new Date();

		if (existing) {
			if (c.externalScore > 0 || c.externalRank != null) {
				await database
					.update(projects)
					.set({
						externalScore: c.externalScore,
						...(c.externalRank != null ? { externalRank: c.externalRank } : {}),
						updatedAt: now
					})
					.where(eq(projects.id, existing.id));
				updated++;
			} else {
				skipped++;
			}
			continue;
		}

		let slug = slugify(c.name) || `item-${randomUUID().slice(0, 8)}`;
		const slugTaken = await database
			.select({ id: projects.id })
			.from(projects)
			.where(eq(projects.slug, slug))
			.limit(1);
		if (slugTaken.length > 0) {
			slug = `${slug}-${randomUUID().slice(0, 5)}`;
		}

		await database.insert(projects).values({
			id: `proj_${randomUUID()}`,
			slug,
			name: c.name,
			tagline: c.tagline,
			description: c.description,
			sourceUrl: c.sourceUrl,
			homepageUrl: c.homepageUrl ?? null,
			creatorName: c.creatorName,
			creatorUrl: c.creatorUrl,
			feedSource: 'ai',
			sourceOrigin: c.sourceOrigin,
			externalScore: c.externalScore,
			externalRank: c.externalRank ?? null,
			substackId: subBySlug.get(c.substackSlug) ?? fallbackSubId,
			submittedById: null,
			license: c.license ?? null,
			tags: JSON.stringify(c.tags),
			platforms: JSON.stringify(['linux']),
			recommendCount: 0,
			visibilityCount: 0,
			loveCount: 0,
			commentCount: 0,
			status: 'active',
			createdAt: now,
			updatedAt: now
		});
		inserted++;
	}

	return { inserted, updated, skipped };
}

export async function runIngestionPipeline(
	database: LibSQLDatabase<typeof schema>,
	sources: SourceOrigin[] = ['github', 'hackernews', 'reddit', 'distrowatch', 'x']
) {
	const collected: IngestedCandidate[] = [];
	const perSource: Record<string, number> = {};

	if (sources.includes('github')) {
		const gh = await fetchGitHubTrending(8);
		perSource.github = gh.length;
		collected.push(...gh);
	}
	if (sources.includes('hackernews')) {
		const hn = await fetchHackerNewsShowHN(8);
		perSource.hackernews = hn.length;
		collected.push(...hn);
	}
	if (sources.includes('reddit')) {
		const rd = await fetchRedditDiscoveries(['selfhosted', 'LocalLLaMA'], 5);
		perSource.reddit = rd.length;
		collected.push(...rd);
	}
	if (sources.includes('distrowatch')) {
		const dw = await fetchDistroWatchRankings(12);
		perSource.distrowatch = dw.length;
		collected.push(...dw);
	}
	if (sources.includes('x')) {
		const x = await fetchXFeedCandidates(8);
		perSource.x = x.length;
		collected.push(...x);
	}

	const summary = await ingestCandidates(database, collected);
	return { perSource, ...summary };
}
