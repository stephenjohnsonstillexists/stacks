import { json } from '@sveltejs/kit';
import { eq, sql } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { projectAlternatives } from '$lib/server/db/schema';
import { checkRateLimit } from '$lib/server/rate-limit';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ params, locals }) => {
	if (!locals.user) {
		return json({ error: 'Sign in to upvote an alternative.' }, { status: 401 });
	}

	const rl = checkRateLimit(`altvote:${locals.user.id}`, 30, 5 * 60 * 1000);
	if (!rl.allowed) {
		return json(
			{ error: `Rate limit reached. Try again in ${rl.retryAfterSeconds}s.` },
			{ status: 429 }
		);
	}

	const id = params.id?.trim();
	if (!id) {
		return json({ error: 'Missing alternative id.' }, { status: 400 });
	}

	const [existing] = await db
		.select({ id: projectAlternatives.id, upvotes: projectAlternatives.upvotes })
		.from(projectAlternatives)
		.where(eq(projectAlternatives.id, id))
		.limit(1);

	if (!existing) {
		return json({ error: 'Alternative entry not found.' }, { status: 404 });
	}

	await db
		.update(projectAlternatives)
		.set({ upvotes: sql`${projectAlternatives.upvotes} + 1` })
		.where(eq(projectAlternatives.id, id));

	return json({ id, upvotes: existing.upvotes + 1 });
};
