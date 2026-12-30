import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	return {
		user: locals.user
			? {
					id: locals.user.id,
					name: locals.user.name,
					email: locals.user.email,
					username: (locals.user as { username?: string | null }).username ?? null,
					role: (locals.user as { role?: string | null }).role ?? 'user'
				}
			: null
	};
};
