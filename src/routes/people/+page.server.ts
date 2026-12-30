import { db } from '$lib/server/db';
import { listPublicProfiles } from '$lib/server/profiles';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const profiles = await listPublicProfiles(db, 50);
	return { profiles };
};
