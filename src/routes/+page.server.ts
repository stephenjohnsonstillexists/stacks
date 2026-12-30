import { desc, eq } from 'drizzle-orm';
import { matchesHardware } from '$lib/platforms';
import { db } from '$lib/server/db';
import { comments, projectAlternatives, projects, stackItems, substacks, user } from '$lib/server/db/schema';
import { getUserStackMap } from '$lib/server/my-stack';
import { getRankedStacks } from '$lib/server/rankings';
import { getUserSignals } from '$lib/server/signals';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals }) => {
	const feed = url.searchParams.get('feed') ?? 'hybrid';
	const sort = url.searchParams.get('sort') ?? 'rising';
	const substackSlug = url.searchParams.get('substack') ?? '';
	const platform = url.searchParams.get('platform')?.toLowerCase() ?? '';
	const hw = url.searchParams.get('hw')?.toLowerCase() ?? '';

	const allSubstacks = await db.select().from(substacks).orderBy(substacks.name);

	const rawProjects = await db
		.select({
			project: projects,
			substackName: substacks.name,
			substackSlug: substacks.slug,
			submitterName: user.name,
			submitterUsername: user.username,
			submitterImage: user.image
		})
		.from(projects)
		.innerJoin(substacks, eq(projects.substackId, substacks.id))
		.leftJoin(user, eq(projects.submittedById, user.id))
		.where(eq(projects.status, 'active'));

	const recentCommentsRaw = await db
		.select({
			id: comments.id,
			targetType: comments.targetType,
			targetId: comments.targetId,
			body: comments.body,
			createdAt: comments.createdAt,
			authorName: user.name,
			authorUsername: user.username
		})
		.from(comments)
		.innerJoin(user, eq(comments.authorId, user.id))
		.where(eq(comments.status, 'active'))
		.orderBy(desc(comments.createdAt))
		.limit(30);

	// Map latest comment per project for inline "Latest Take" previews
	const latestTakeByProject = new Map<
		string,
		{ body: string; authorName: string; authorUsername: string | null; createdAt: Date }
	>();
	for (const c of recentCommentsRaw) {
		if (c.targetType === 'project' && !latestTakeByProject.has(c.targetId)) {
			latestTakeByProject.set(c.targetId, {
				body: c.body,
				authorName: c.authorName,
				authorUsername: c.authorUsername,
				createdAt: c.createdAt
			});
		}
	}

	const projectLookup = new Map(rawProjects.map((r) => [r.project.id, r.project]));

	const latestTakes = recentCommentsRaw
		.filter((c) => c.targetType === 'project' && projectLookup.has(c.targetId))
		.slice(0, 5)
		.map((c) => {
			const proj = projectLookup.get(c.targetId)!;
			return {
				id: c.id,
				body: c.body,
				createdAt: c.createdAt,
				authorName: c.authorName,
				authorUsername: c.authorUsername,
				projectSlug: proj.slug,
				projectName: proj.name
			};
		});

	const allAltRows = await db
		.select({ projectId: projectAlternatives.projectId })
		.from(projectAlternatives);
	const altCountByProject = new Map<string, number>();
	for (const a of allAltRows) {
		altCountByProject.set(a.projectId, (altCountByProject.get(a.projectId) ?? 0) + 1);
	}

	const filteredProjects = rawProjects
		.filter((row) => {
			if (feed === 'ai' && row.project.feedSource !== 'ai') return false;
			if (feed === 'people' && row.project.feedSource !== 'people') return false;
			if (substackSlug && row.substackSlug !== substackSlug) return false;
			return true;
		})
		.map((row) => ({
			...row.project,
			tags: JSON.parse(row.project.tags) as string[],
			platforms: JSON.parse(row.project.platforms) as string[],
			substackName: row.substackName,
			substackSlug: row.substackSlug,
			submitterName: row.submitterName,
			submitterUsername: row.submitterUsername,
			submitterImage: row.submitterImage,
			altCount: altCountByProject.get(row.project.id) ?? 0,
			latestTake: latestTakeByProject.get(row.project.id) ?? null
		}))
		.filter((p) => {
			if (platform && !p.platforms.some((pl) => pl.toLowerCase() === platform)) return false;
			if (hw && !matchesHardware(p, hw)) return false;
			return true;
		})
		.sort((a, b) => {
			if (substackSlug === 'linux-distros' && sort === 'rising') {
				const rankA = a.externalRank ?? 9999;
				const rankB = b.externalRank ?? 9999;
				if (rankA !== rankB) return rankA - rankB;
			}
			if (sort === 'loved') return b.loveCount - a.loveCount;
			if (sort === 'recommended') return b.recommendCount - a.recommendCount;
			if (sort === 'newest') return b.createdAt.getTime() - a.createdAt.getTime();
			// Default "rising": gradual time decay + 3 signals + stronger downloads weight
			const nowMs = Date.now();
			const ageHoursA = Math.max(1, (nowMs - a.createdAt.getTime()) / (60 * 60 * 1000));
			const ageHoursB = Math.max(1, (nowMs - b.createdAt.getTime()) / (60 * 60 * 1000));
			const scoreA =
				(a.visibilityCount * 3 +
					a.loveCount * 2 +
					a.recommendCount * 2 +
					a.downloadsCount * 0.08) /
				Math.pow(ageHoursA + 12, 0.45);
			const scoreB =
				(b.visibilityCount * 3 +
					b.loveCount * 2 +
					b.recommendCount * 2 +
					b.downloadsCount * 0.08) /
				Math.pow(ageHoursB + 12, 0.45);
			return scoreB - scoreA;
		});

	const featuredStacks = await getRankedStacks(db, {
		metric: 'trending',
		window: 'all',
		limit: 20
	});

	let matchingStacks: typeof featuredStacks = [];
	if (platform || hw) {
		const allStackItems = await db
			.select({
				stackId: stackItems.stackId,
				platforms: projects.platforms,
				hardwareNotes: projects.hardwareNotes,
				tags: projects.tags
			})
			.from(stackItems)
			.innerJoin(projects, eq(stackItems.projectId, projects.id));

		const itemsByStack = new Map<
			string,
			Array<{ platforms: string[]; hardwareNotes: string | null; tags: string[] }>
		>();
		for (const item of allStackItems) {
			const list = itemsByStack.get(item.stackId) ?? [];
			list.push({
				platforms: JSON.parse(item.platforms) as string[],
				hardwareNotes: item.hardwareNotes,
				tags: JSON.parse(item.tags) as string[]
			});
			itemsByStack.set(item.stackId, list);
		}

		matchingStacks = featuredStacks
			.filter((s) => {
				const items = itemsByStack.get(s.id) ?? [];
				const stackHaystack = `${s.name} ${s.purpose} ${s.description}`.toLowerCase();
				const platformOk =
					!platform ||
					stackHaystack.includes(platform) ||
					items.some((it) => it.platforms.some((pl) => pl.toLowerCase() === platform));
				const hwOk =
					!hw ||
					matchesHardware({ description: stackHaystack }, hw) ||
					items.some((it) => matchesHardware(it, hw));
				return platformOk && hwOk;
			})
			.slice(0, 6);
	}

	const publicLabs = await db
		.select({
			id: user.id,
			name: user.name,
			username: user.username,
			bio: user.bio
		})
		.from(user)
		.where(eq(user.stackVisibility, 'public'))
		.orderBy(desc(user.trustScore))
		.limit(6);

	const userSignals = locals.user ? await getUserSignals(db, locals.user.id) : {};
	const userStackMap = locals.user ? await getUserStackMap(db, locals.user.id) : {};

	return {
		feed,
		sort,
		substackSlug,
		platform,
		hw,
		substacks: allSubstacks,
		projects: filteredProjects,
		stacks: featuredStacks.slice(0, 6),
		matchingStacks,
		publicLabs,
		latestTakes,
		stats: {
			projects: rawProjects.length,
			builders: publicLabs.length,
			takes: recentCommentsRaw.length
		},
		userSignals,
		userStackMap
	};
};
