import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import {
	isValidSignalType,
	isValidTargetType,
	toggleSignal
} from '$lib/server/signals';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return json({ error: 'Sign in to cast signals.' }, { status: 401 });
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

	const { targetType, targetId, signalType } = body as Record<string, unknown>;

	if (!isValidTargetType(targetType)) {
		return json({ error: 'Invalid targetType. Expected "project" or "stack".' }, { status: 400 });
	}
	if (typeof targetId !== 'string' || !targetId.trim()) {
		return json({ error: 'Missing targetId.' }, { status: 400 });
	}
	if (!isValidSignalType(signalType)) {
		return json(
			{ error: 'Invalid signalType. Expected "recommend", "visibility", or "love".' },
			{ status: 400 }
		);
	}

	const result = await toggleSignal(db, {
		userId: locals.user.id,
		targetType,
		targetId: targetId.trim(),
		signalType
	});

	if (!result) {
		return json({ error: 'Target not found.' }, { status: 404 });
	}

	return json(result);
};
