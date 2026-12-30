import { desc, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { comments, projects, user } from '$lib/server/db/schema';
import { getRankedStacks } from '$lib/server/rankings';
import { getUserSignals } from '$lib/server/signals';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	const rankedStacks = await getRankedStacks(db, {
		metric: 'trending',
		window: 'all',
		limit: 6
	});

	const recentComments = await db
		.select({
			id: comments.id,
			targetId: comments.targetId,
			body: comments.body,
			createdAt: comments.createdAt,
			authorName: user.name,
			authorUsername: user.username,
			projectSlug: projects.slug,
			projectName: projects.name
		})
		.from(comments)
		.innerJoin(user, eq(comments.authorId, user.id))
		.innerJoin(projects, eq(comments.targetId, projects.id))
		.where(eq(comments.status, 'active'))
		.orderBy(desc(comments.createdAt))
		.limit(4);

	const publicLabs = await db
		.select({
			id: user.id,
			name: user.name,
			username: user.username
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
			latestTakes: recentComments,
			publicLabs,
			userSignals
		}
	};
};
