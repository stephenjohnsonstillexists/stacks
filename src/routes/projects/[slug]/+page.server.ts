import { error } from '@sveltejs/kit';
import { and, asc, desc, eq, inArray, ne, or } from 'drizzle-orm';
import { db } from '$lib/server/db';
import {
	projectAlternatives,
	projectForks,
	projects,
	stackItems,
	stacks,
	substacks,
	user
} from '$lib/server/db/schema';
import { listComments } from '$lib/server/comments';
import { getUserStackMap } from '$lib/server/my-stack';
import { getUserSignals } from '$lib/server/signals';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	const [row] = await db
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
		.where(eq(projects.slug, params.slug))
		.limit(1);

	if (!row || row.project.status !== 'active') {
		error(404, 'Project not found');
	}

	const project = {
		...row.project,
		tags: JSON.parse(row.project.tags) as string[],
		platforms: JSON.parse(row.project.platforms) as string[],
		substackName: row.substackName,
		substackSlug: row.substackSlug,
		submitterName: row.submitterName,
		submitterUsername: row.submitterUsername,
		submitterImage: row.submitterImage
	};

	const alternativesRaw = await db
		.select({
			id: projectAlternatives.id,
			reason: projectAlternatives.reason,
			upvotes: projectAlternatives.upvotes,
			altId: projects.id,
			altSlug: projects.slug,
			altName: projects.name,
			altTagline: projects.tagline,
			altLicense: projects.license,
			altPlatforms: projects.platforms
		})
		.from(projectAlternatives)
		.innerJoin(projects, eq(projectAlternatives.alternativeProjectId, projects.id))
		.where(eq(projectAlternatives.projectId, project.id))
		.orderBy(desc(projectAlternatives.upvotes));

	const alternatives = alternativesRaw.map((a) => ({
		...a,
		altPlatforms: JSON.parse(a.altPlatforms) as string[]
	}));

	const allTools = await db
		.select({
			id: projects.id,
			slug: projects.slug,
			name: projects.name,
			creatorName: projects.creatorName
		})
		.from(projects)
		.where(eq(projects.status, 'active'))
		.orderBy(asc(projects.name));

	const forkRows = await db
		.select({
			id: projectForks.id,
			upstreamProjectId: projectForks.upstreamProjectId,
			forkProjectId: projectForks.forkProjectId,
			forkType: projectForks.forkType,
			summary: projectForks.summary
		})
		.from(projectForks)
		.where(
			or(
				eq(projectForks.upstreamProjectId, project.id),
				eq(projectForks.forkProjectId, project.id)
			)
		);

	const relatedForks = await Promise.all(
		forkRows.map(async (f) => {
			const isUpstream = f.upstreamProjectId === project.id;
			const otherId = isUpstream ? f.forkProjectId : f.upstreamProjectId;
			const [other] = await db
				.select({ slug: projects.slug, name: projects.name, tagline: projects.tagline })
				.from(projects)
				.where(eq(projects.id, otherId))
				.limit(1);
			return {
				id: f.id,
				direction: isUpstream ? ('fork' as const) : ('upstream' as const),
				forkType: f.forkType,
				summary: f.summary,
				otherProject: other ?? null
			};
		})
	);

	const usedInStacks = await db
		.select({
			id: stacks.id,
			slug: stacks.slug,
			name: stacks.name,
			tier: stacks.tier,
			role: stackItems.role
		})
		.from(stackItems)
		.innerJoin(stacks, eq(stackItems.stackId, stacks.id))
		.where(eq(stackItems.projectId, project.id))
		.orderBy(asc(stacks.name));

	// Compute "Paired With" co-occurring tools from real Stacks
	let pairedWith: Array<{ slug: string; name: string; sharedStacks: number }> = [];
	if (usedInStacks.length > 0) {
		const stackIds = usedInStacks.map((s) => s.id);
		const altIds = new Set(alternatives.map((a) => a.altId));
		const coRows = await db
			.select({
				projectId: projects.id,
				slug: projects.slug,
				name: projects.name
			})
			.from(stackItems)
			.innerJoin(projects, eq(stackItems.projectId, projects.id))
			.where(
				and(
					inArray(stackItems.stackId, stackIds),
					ne(stackItems.projectId, project.id),
					eq(projects.status, 'active')
				)
			);

		const counts = new Map<string, { slug: string; name: string; sharedStacks: number }>();
		for (const r of coRows) {
			if (altIds.has(r.projectId)) continue;
			const cur = counts.get(r.projectId);
			if (cur) {
				cur.sharedStacks += 1;
			} else {
				counts.set(r.projectId, { slug: r.slug, name: r.name, sharedStacks: 1 });
			}
		}
		pairedWith = [...counts.values()]
			.sort((a, b) => b.sharedStacks - a.sharedStacks || a.name.localeCompare(b.name))
			.slice(0, 6);
	}

	const projectComments = await listComments(db, 'project', project.id);
	const userSignals = locals.user ? await getUserSignals(db, locals.user.id) : {};
	const userStackMap = locals.user ? await getUserStackMap(db, locals.user.id) : {};

	return {
		project,
		alternatives,
		allTools,
		forks: relatedForks.filter((f) => f.otherProject !== null),
		usedInStacks,
		pairedWith,
		comments: projectComments,
		activeSignals: userSignals[`project:${project.id}`] ?? [],
		myStackStatus: userStackMap[`project:${project.id}`] ?? null
	};
};
