import { json } from '@sveltejs/kit';
import { randomUUID } from 'node:crypto';
import { db } from '$lib/server/db';
import { reports } from '$lib/server/db/schema';
import { checkRateLimit } from '$lib/server/rate-limit';
import type { RequestHandler } from './$types';

const ALLOWED_TARGETS = new Set(['project', 'stack', 'comment', 'user']);
const ALLOWED_CATEGORIES = new Set([
	'spam',
	'scam',
	'malware',
	'doxxing',
	'harassment',
	'platform_abuse'
]);

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return json({ error: 'Sign in to submit a report.' }, { status: 401 });
	}

	const rl = checkRateLimit(`report:${locals.user.id}`, 10, 10 * 60 * 1000);
	if (!rl.allowed) {
		return json(
			{ error: `Too many reports. Try again in ${rl.retryAfterSeconds}s.` },
			{ status: 429 }
		);
	}

	let body: {
		targetType?: string;
		targetId?: string;
		category?: string;
		details?: string;
	};
	try {
		body = await request.json();
	} catch {
		return json({ error: 'Invalid JSON body.' }, { status: 400 });
	}

	if (!body.targetType || !ALLOWED_TARGETS.has(body.targetType)) {
		return json({ error: 'Invalid report target.' }, { status: 400 });
	}
	if (!body.targetId || body.targetId.trim().length < 2) {
		return json({ error: 'Missing targetId.' }, { status: 400 });
	}
	if (!body.category || !ALLOWED_CATEGORIES.has(body.category)) {
		return json(
			{
				error:
					'Reports are limited to narrow rules: spam, scam, malware, doxxing, harassment, or platform_abuse.'
			},
			{ status: 400 }
		);
	}

	const details = body.details?.trim().slice(0, 500) || null;

	await db.insert(reports).values({
		id: `rep_${randomUUID().slice(0, 12)}`,
		reporterId: locals.user.id,
		targetType: body.targetType as 'project' | 'stack' | 'comment' | 'user',
		targetId: body.targetId.trim(),
		category: body.category as
			| 'spam'
			| 'scam'
			| 'malware'
			| 'doxxing'
			| 'harassment'
			| 'platform_abuse',
		details,
		status: 'open',
		createdAt: new Date()
	});

	return json({ ok: true }, { status: 201 });
};
