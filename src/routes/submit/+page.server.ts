import { redirect } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { substacks } from '$lib/server/db/schema';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) {
		redirect(302, '/auth?next=/submit');
	}
	const allSubstacks = await db.select().from(substacks).orderBy(substacks.name);
	return { substacks: allSubstacks };
};
