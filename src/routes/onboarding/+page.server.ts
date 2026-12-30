import { redirect } from '@sveltejs/kit';
import { desc, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { projects, user } from '$lib/server/db/schema';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) {
		redirect(303, '/auth?next=/onboarding');
	}

	const [profileRow] = await db
		.select({
			id: user.id,
			name: user.name,
			username: user.username,
			image: user.image,
			bio: user.bio,
			hardwareProfile: user.hardwareProfile,
			stackVisibility: user.stackVisibility
		})
		.from(user)
		.where(eq(user.id, locals.user.id))
		.limit(1);

	const starterTools = await db
		.select({
			id: projects.id,
			slug: projects.slug,
			name: projects.name,
			tagline: projects.tagline,
			platforms: projects.platforms
		})
		.from(projects)
		.where(eq(projects.status, 'active'))
		.orderBy(desc(projects.loveCount), desc(projects.recommendCount))
		.limit(36);

	return {
		profile: profileRow ?? {
			id: locals.user.id,
			name: locals.user.name,
			username: null,
			image: null,
			bio: null,
			hardwareProfile: null,
			stackVisibility: 'public' as const
		},
		starterTools: starterTools.map((t) => ({
			...t,
			platforms: JSON.parse(t.platforms) as string[]
		}))
	};
};
