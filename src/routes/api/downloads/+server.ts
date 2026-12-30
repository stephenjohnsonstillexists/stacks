import { json } from '@sveltejs/kit';
import { eq, sql } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { projects, stacks } from '$lib/server/db/schema';
import { checkRateLimit } from '$lib/server/rate-limit';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	const ip = getClientAddress?.() ?? 'anon';
	const rl = checkRateLimit(`dl:${ip}`, 60, 5 * 60 * 1000);
	if (!rl.allowed) {
		return json({ ok: false }, { status: 429 });
	}

	let body: { targetType?: string; targetId?: string };
	try {
		body = await request.json();
	} catch {
		return json({ error: 'Invalid JSON' }, { status: 400 });
	}

	const id = body.targetId?.trim();
	if (!id) return json({ error: 'Missing targetId' }, { status: 400 });

	if (body.targetType === 'project') {
		await db
			.update(projects)
			.set({ downloadsCount: sql`${projects.downloadsCount} + 1` })
			.where(eq(projects.id, id));
		return json({ ok: true });
	}

	if (body.targetType === 'stack') {
		await db
			.update(stacks)
			.set({ downloadsCount: sql`${stacks.downloadsCount} + 1` })
			.where(eq(stacks.id, id));
		return json({ ok: true });
	}

	return json({ error: 'Invalid targetType' }, { status: 400 });
};
