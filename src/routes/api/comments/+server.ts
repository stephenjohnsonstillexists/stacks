import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { createComment, listComments } from '$lib/server/comments';
import { checkRateLimit } from '$lib/server/rate-limit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	const targetType = url.searchParams.get('targetType');
	const targetId = url.searchParams.get('targetId');

	if (targetType !== 'project' && targetType !== 'stack') {
		return json({ error: 'Invalid targetType.' }, { status: 400 });
	}
	if (!targetId || !targetId.trim()) {
		return json({ error: 'Missing targetId.' }, { status: 400 });
	}

	const items = await listComments(db, targetType, targetId.trim());
	return json({ comments: items });
};

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return json({ error: 'Sign in to post a comment.' }, { status: 401 });
	}

	const rl = checkRateLimit(`comment:${locals.user.id}`, 20, 5 * 60 * 1000);
	if (!rl.allowed) {
		return json(
			{ error: `Slow down a bit. Try again in ${rl.retryAfterSeconds}s.` },
			{ status: 429 }
		);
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

	const { targetType, targetId, text, parentId } = body as Record<string, unknown>;

	if (targetType !== 'project' && targetType !== 'stack') {
		return json({ error: 'Invalid targetType.' }, { status: 400 });
	}
	if (typeof targetId !== 'string' || !targetId.trim()) {
		return json({ error: 'Missing targetId.' }, { status: 400 });
	}
	if (typeof text !== 'string' || !text.trim() || text.trim().length > 4000) {
		return json({ error: 'Comment must be between 1 and 4000 characters.' }, { status: 400 });
	}

	const created = await createComment(db, {
		authorId: locals.user.id,
		targetType,
		targetId: targetId.trim(),
		body: text,
		parentId: typeof parentId === 'string' && parentId.trim() ? parentId.trim() : null
	});

	if (!created) {
		return json({ error: 'Target not found.' }, { status: 404 });
	}

	return json({ comment: created }, { status: 201 });
};
