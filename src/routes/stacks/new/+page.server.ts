import { asc, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { projects, stackItems, stacks, substacks } from '$lib/server/db/schema';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const forkSlug = url.searchParams.get('fork')?.trim() ?? '';

	const [allSubstacks, allProjects] = await Promise.all([
		db
			.select({ id: substacks.id, slug: substacks.slug, name: substacks.name })
			.from(substacks)
			.orderBy(asc(substacks.name)),
		db
			.select({
				id: projects.id,
				slug: projects.slug,
				name: projects.name,
				creatorName: projects.creatorName
			})
			.from(projects)
			.where(eq(projects.status, 'active'))
			.orderBy(asc(projects.name))
	]);

	let forkSource: {
		id: string;
		slug: string;
		name: string;
		purpose: string;
		description: string;
		substackId: string | null;
		installCompose: string | null;
		installGuide: string | null;
		items: Array<{ projectId: string; role: string; notes: string }>;
	} | null = null;

	if (forkSlug) {
		const [parent] = await db
			.select()
			.from(stacks)
			.where(eq(stacks.slug, forkSlug))
			.limit(1);

		if (parent && parent.status === 'active') {
			const parentItems = await db
				.select({
					projectId: stackItems.projectId,
					role: stackItems.role,
					notes: stackItems.notes
				})
				.from(stackItems)
				.where(eq(stackItems.stackId, parent.id))
				.orderBy(asc(stackItems.sortOrder));

			forkSource = {
				id: parent.id,
				slug: parent.slug,
				name: `${parent.name} (Fork)`,
				purpose: parent.purpose,
				description: parent.description,
				substackId: parent.substackId,
				installCompose: parent.installCompose,
				installGuide: parent.installGuide,
				items: parentItems.map((it) => ({
					projectId: it.projectId,
					role: it.role,
					notes: it.notes ?? ''
				}))
			};
		}
	}

	return {
		substacks: allSubstacks,
		projects: allProjects,
		forkSource
	};
};
