import { desc, eq } from 'drizzle-orm';
import { matchesHardware } from '$lib/platforms';
import { db } from '$lib/server/db';
import { projectAlternatives, projects, substacks } from '$lib/server/db/schema';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const q = url.searchParams.get('q')?.trim().toLowerCase() ?? '';
	const platform = url.searchParams.get('platform')?.trim().toLowerCase() ?? '';
	const hw = url.searchParams.get('hw')?.trim().toLowerCase() ?? '';

	const allProjects = await db
		.select({
			id: projects.id,
			slug: projects.slug,
			name: projects.name,
			tagline: projects.tagline,
			description: projects.description,
			license: projects.license,
			platforms: projects.platforms,
			tags: projects.tags,
			hardwareNotes: projects.hardwareNotes,
			substackName: substacks.name
		})
		.from(projects)
		.innerJoin(substacks, eq(projects.substackId, substacks.id))
		.where(eq(projects.status, 'active'));

	const projMap = new Map(
		allProjects.map((p) => [
			p.id,
			{
				...p,
				platforms: JSON.parse(p.platforms) as string[],
				tags: JSON.parse(p.tags) as string[]
			}
		])
	);

	const altRows = await db
		.select()
		.from(projectAlternatives)
		.orderBy(desc(projectAlternatives.upvotes));

	const grouped = new Map<
		string,
		Array<{
			id: string;
			reason: string;
			upvotes: number;
			slug: string;
			name: string;
			license: string | null;
			platforms: string[];
			hardwareNotes: string | null;
		}>
	>();

	for (const row of altRows) {
		const altProj = projMap.get(row.alternativeProjectId);
		if (!altProj) continue;

		if (platform && !altProj.platforms.some((pl) => pl.toLowerCase() === platform)) continue;
		if (hw && !matchesHardware(altProj, hw)) continue;

		const list = grouped.get(row.projectId) ?? [];
		list.push({
			id: row.id,
			reason: row.reason,
			upvotes: row.upvotes,
			slug: altProj.slug,
			name: altProj.name,
			license: altProj.license,
			platforms: altProj.platforms,
			hardwareNotes: altProj.hardwareNotes
		});
		grouped.set(row.projectId, list);
	}

	const comparisons = [...grouped.entries()]
		.map(([projId, alts]) => {
			const base = projMap.get(projId);
			if (!base) return null;
			return {
				project: {
					id: base.id,
					slug: base.slug,
					name: base.name,
					tagline: base.tagline,
					license: base.license,
					platforms: base.platforms,
					substackName: base.substackName
				},
				alternatives: alts
			};
		})
		.filter((item): item is NonNullable<typeof item> => item !== null)
		.filter((item) => {
			if (!q) return true;
			if (
				item.project.name.toLowerCase().includes(q) ||
				item.project.tagline.toLowerCase().includes(q) ||
				item.project.substackName.toLowerCase().includes(q)
			) {
				return true;
			}
			return item.alternatives.some(
				(a) => a.name.toLowerCase().includes(q) || a.reason.toLowerCase().includes(q)
			);
		})
		.sort((a, b) => b.alternatives.length - a.alternatives.length || a.project.name.localeCompare(b.project.name));

	return {
		q: url.searchParams.get('q') ?? '',
		platform,
		hw,
		comparisons
	};
};
