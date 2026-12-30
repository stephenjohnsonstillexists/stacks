import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const next = url.searchParams.get('next') ?? '/';
	if (locals.user) {
		redirect(302, next.startsWith('/') ? next : '/');
	}
	return { next: next.startsWith('/') ? next : '/' };
};
