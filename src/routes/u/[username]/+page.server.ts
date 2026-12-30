import { error } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { getUserStackMap } from '$lib/server/my-stack';
import { getProfileByUsername } from '$lib/server/profiles';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	const profile = await getProfileByUsername(db, params.username, locals.user?.id ?? null);
	if (!profile) {
		error(404, 'Stack profile not found');
	}

	const isOwner = locals.user?.id === profile.user.id;
	const viewerStackMap =
		locals.user && !isOwner ? await getUserStackMap(db, locals.user.id) : {};

	return {
		profile,
		isOwner,
		viewerStackMap
	};
};
