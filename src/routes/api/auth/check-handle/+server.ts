import { json } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { user } from '$lib/server/db/schema';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	const raw = (url.searchParams.get('handle') ?? '').trim().toLowerCase();
	if (!raw) {
		return json({ valid: false, available: false, reason: 'empty' });
	}
	if (!/^[a-z0-9_-]{2,32}$/.test(raw)) {
		return json({
			valid: false,
			available: false,
			reason: 'Use 2-32 lowercase letters, numbers, hyphens, or underscores.'
		});
	}

	const existing = await db
		.select({ id: user.id })
		.from(user)
		.where(eq(user.username, raw))
		.limit(1);

	return json({
		valid: true,
		available: existing.length === 0,
		handle: raw
	});
};
