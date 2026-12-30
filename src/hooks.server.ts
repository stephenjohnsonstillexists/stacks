import { svelteKitHandler } from 'better-auth/svelte-kit';
import { building } from '$app/environment';
import { auth } from '$lib/server/auth';
import type { Handle, HandleServerError } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
	if (!building) {
		try {
			const session = await auth.api.getSession({
				headers: event.request.headers
			});
			event.locals.session = session?.session ?? null;
			event.locals.user = session?.user ?? null;
		} catch (err) {
			console.error('[hooks.server.ts] getSession error:', err);
			event.locals.session = null;
			event.locals.user = null;
		}
	}

	return svelteKitHandler({ event, resolve, auth, building });
};

export const handleError: HandleServerError = ({ error }) => {
	console.error('[hooks.server.ts] Unhandled server error:', error);
	return { message: 'Internal Error' };
};
