import { error } from '@sveltejs/kit';
import { asc, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { projects, stackItems, stacks, substacks } from '$lib/server/db/schema';
import { listComments } from '$lib/server/comments';
import { getUserStackMap } from '$lib/server/my-stack';
import { getUserSignals } from '$lib/server/signals';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	const [stack] = await db
		.select()
		.from(stacks)
		.where(eq(stacks.slug, params.slug))
		.limit(1);

	if (!stack || stack.status !== 'active') {
		error(404, 'Stack not found');
	}

	const [substack] = stack.substackId
		? await db.select().from(substacks).where(eq(substacks.id, stack.substackId)).limit(1)
		: [null];

	const [forkedFrom] = stack.forkedFromStackId
		? await db
				.select({ slug: stacks.slug, name: stacks.name })
				.from(stacks)
				.where(eq(stacks.id, stack.forkedFromStackId))
				.limit(1)
		: [null];

	const components = await db
		.select({
			id: stackItems.id,
			role: stackItems.role,
			sortOrder: stackItems.sortOrder,
			notes: stackItems.notes,
			projectSlug: projects.slug,
			projectName: projects.name,
			projectTagline: projects.tagline,
			projectSourceUrl: projects.sourceUrl,
			projectCreatorName: projects.creatorName,
			projectPlatforms: projects.platforms
		})
		.from(stackItems)
		.innerJoin(projects, eq(stackItems.projectId, projects.id))
		.where(eq(stackItems.stackId, stack.id))
		.orderBy(asc(stackItems.sortOrder));

	const stackComments = await listComments(db, 'stack', stack.id);
	const userSignals = locals.user ? await getUserSignals(db, locals.user.id) : {};
	const userStackMap = locals.user ? await getUserStackMap(db, locals.user.id) : {};

	return {
		stack,
		substack,
		forkedFrom,
		components: components.map((c) => ({
			...c,
			projectPlatforms: JSON.parse(c.projectPlatforms) as string[]
		})),
		comments: stackComments,
		activeSignals: userSignals[`stack:${stack.id}`] ?? [],
		myStackStatus: userStackMap[`stack:${stack.id}`] ?? null
	};
};
