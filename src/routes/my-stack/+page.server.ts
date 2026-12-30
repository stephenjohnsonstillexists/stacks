import { redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { user } from '$lib/server/db/schema';
import { getUserStackEntriesDetailed } from '$lib/server/profiles';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) {
		redirect(302, '/auth?next=/my-stack');
	}

	const [profileUser] = await db
		.select({
			id: user.id,
			name: user.name,
			username: user.username,
			image: user.image,
			bio: user.bio,
			hardwareProfile: user.hardwareProfile,
			stackVisibility: user.stackVisibility,
			twoFactorEnabled: user.twoFactorEnabled
		})
		.from(user)
		.where(eq(user.id, locals.user.id))
		.limit(1);

	const entries = await getUserStackEntriesDetailed(db, locals.user.id);

	return {
		profileUser,
		entries
	};
};
