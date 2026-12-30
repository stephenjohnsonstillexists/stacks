import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import {
	isValidUsageStatus,
	removeUserStackEntry,
	upsertUserStackEntry
} from '$lib/server/my-stack';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return json({ error: 'Sign in to save items to My Stack.' }, { status: 401 });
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

	const { targetType, targetId, usageStatus = 'running', notes } = body as Record<string, unknown>;

	if (targetType !== 'project' && targetType !== 'stack') {
		return json({ error: 'Invalid targetType.' }, { status: 400 });
	}
	if (typeof targetId !== 'string' || !targetId.trim()) {
		return json({ error: 'Missing targetId.' }, { status: 400 });
	}
	if (!isValidUsageStatus(usageStatus)) {
		return json({ error: 'Invalid usageStatus.' }, { status: 400 });
	}

	const result = await upsertUserStackEntry(db, {
		userId: locals.user.id,
		targetType,
		targetId: targetId.trim(),
		usageStatus,
		notes: typeof notes === 'string' ? notes.trim() : null
	});

	if (!result) {
		return json({ error: 'Target not found.' }, { status: 404 });
	}

	return json(result);
};

export const DELETE: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return json({ error: 'Sign in to update My Stack.' }, { status: 401 });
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

	const { targetType, targetId } = body as Record<string, unknown>;
	if (targetType !== 'project' && targetType !== 'stack') {
		return json({ error: 'Invalid targetType.' }, { status: 400 });
	}
	if (typeof targetId !== 'string' || !targetId.trim()) {
		return json({ error: 'Missing targetId.' }, { status: 400 });
	}

	const result = await removeUserStackEntry(db, {
		userId: locals.user.id,
		targetType,
		targetId: targetId.trim()
	});

	return json(result);
};
