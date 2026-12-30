import { desc, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { projects, stacks, substacks, user } from '$lib/server/db/schema';
import { getUserStackMap } from '$lib/server/my-stack';
import { getUserSignals } from '$lib/server/signals';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals }) => {
	const feed = url.searchParams.get('feed') ?? 'hybrid';
	const substackSlug = url.searchParams.get('substack') ?? '';

	const allSubstacks = await db.select().from(substacks).orderBy(substacks.name);

	const rawProjects = await db
		.select({
			project: projects,
			substackName: substacks.name,
			substackSlug: substacks.slug
		})
		.from(projects)
		.innerJoin(substacks, eq(projects.substackId, substacks.id))
		.where(eq(projects.status, 'active'))
		.orderBy(desc(projects.loveCount), desc(projects.recommendCount));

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
			substackSlug: row.substackSlug
		}));

	const featuredStacks = await db
		.select()
		.from(stacks)
		.where(eq(stacks.status, 'active'))
		.orderBy(desc(stacks.loveCount));

	const publicLabs = await db
		.select({
			id: user.id,
			name: user.name,
			username: user.username,
			bio: user.bio
		})
		.from(user)
		.where(eq(user.stackVisibility, 'public'))
		.limit(6);

	const userSignals = locals.user ? await getUserSignals(db, locals.user.id) : {};
	const userStackMap = locals.user ? await getUserStackMap(db, locals.user.id) : {};

	return {
		feed,
		substackSlug,
		substacks: allSubstacks,
		projects: filteredProjects,
		stacks: featuredStacks,
		publicLabs,
		userSignals,
		userStackMap
	};
};
