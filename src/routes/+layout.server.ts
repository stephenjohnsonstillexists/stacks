import { asc, desc, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { substacks, user } from '$lib/server/db/schema';
import { getRankedStacks } from '$lib/server/rankings';
import { getUserSignals } from '$lib/server/signals';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	const [rankedStacks, allSubstacks] = await Promise.all([
		getRankedStacks(db, {
			metric: 'trending',
			window: 'all',
			limit: 20
		}),
		db
			.select({
				id: substacks.id,
				slug: substacks.slug,
				name: substacks.name
			})
			.from(substacks)
			.orderBy(asc(substacks.name))
	]);

	const publicLabs = await db
		.select({
			id: user.id,
			name: user.name,
			username: user.username,
			image: user.image
		})
		.from(user)
		.where(eq(user.stackVisibility, 'public'))
		.orderBy(desc(user.trustScore))
		.limit(6);

	const userSignals = locals.user ? await getUserSignals(db, locals.user.id) : {};

	return {
		user: locals.user
			? {
					id: locals.user.id,
					name: locals.user.name,
					email: locals.user.email,
					username: (locals.user as { username?: string | null }).username ?? null,
					role: (locals.user as { role?: string | null }).role ?? 'user'
				}
			: null,
		rail: {
			rankedStacks,
			substacks: allSubstacks,
			publicLabs,
			userSignals
		}
	};
};
