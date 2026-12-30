import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { isValidVisibility, updateUserProfile } from '$lib/server/profiles';
import type { RequestHandler } from './$types';

export const PATCH: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return json({ error: 'Sign in to update your profile.' }, { status: 401 });
	}

	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return json({ error: 'Invalid JSON payload.' }, { status: 400 });
	}

	if (!body || typeof body !== 'object') {
		return json({ error: 'Invalid request body.' }, { status: 400 });
	}

	const { name, username, bio, hardwareProfile, stackVisibility } = body as Record<
		string,
		unknown
	>;

	if (stackVisibility !== undefined && !isValidVisibility(stackVisibility)) {
		return json(
			{ error: 'Invalid stackVisibility. Expected private, unlisted, or public.' },
			{ status: 400 }
		);
	}

	const result = await updateUserProfile(db, locals.user.id, {
		...(typeof name === 'string' ? { name } : {}),
		...(typeof username === 'string' || username === null ? { username } : {}),
		...(typeof bio === 'string' || bio === null ? { bio } : {}),
		...(typeof hardwareProfile === 'string' || hardwareProfile === null
			? { hardwareProfile }
			: {}),
		...(stackVisibility !== undefined ? { stackVisibility } : {})
	});

	if (!result.ok) {
		return json({ error: result.error }, { status: 400 });
	}

	return json({ ok: true });
};
