import { json } from '@sveltejs/kit';
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { stackItems, stacks } from '$lib/server/db/schema';
import { checkRateLimit } from '$lib/server/rate-limit';
import type { RequestHandler } from './$types';

function slugify(input: string): string {
	return input
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 64);
}

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return json({ error: 'Sign in to create or fork a Stack.' }, { status: 401 });
	}

	const rl = checkRateLimit(`create_stack:${locals.user.id}`, 8, 15 * 60 * 1000);
	if (!rl.allowed) {
		return json(
			{ error: `Rate limit reached. Try again in ${rl.retryAfterSeconds}s.` },
			{ status: 429 }
		);
	}

	let body: {
		name?: string;
		purpose?: string;
		description?: string;
		substackId?: string | null;
		forkedFromStackId?: string | null;
		installCompose?: string | null;
		installGuide?: string | null;
		items?: Array<{ projectId: string; role: string; notes?: string }>;
	};

	try {
		body = await request.json();
	} catch {
		return json({ error: 'Invalid JSON body.' }, { status: 400 });
	}

	const name = body.name?.trim() ?? '';
	const purpose = body.purpose?.trim() ?? '';
	const description = body.description?.trim() || purpose;

	if (name.length < 3 || name.length > 90) {
		return json({ error: 'Stack name must be 3 to 90 characters.' }, { status: 400 });
	}
	if (purpose.length < 8 || purpose.length > 220) {
		return json({ error: 'Purpose must be 8 to 220 characters.' }, { status: 400 });
	}

	const items = (body.items ?? [])
		.filter((it) => it && typeof it.projectId === 'string' && it.projectId.trim().length > 0)
		.slice(0, 24);

	if (items.length === 0) {
		return json({ error: 'Add at least one tool component to your Stack.' }, { status: 400 });
	}

	const baseSlug = slugify(name) || `stack-${Date.now()}`;
	let slug = baseSlug;
	const existing = await db
		.select({ id: stacks.id })
		.from(stacks)
		.where(eq(stacks.slug, slug))
		.limit(1);
	if (existing.length > 0) {
		slug = `${baseSlug}-${randomUUID().slice(0, 5)}`;
	}

	const id = `stack_${randomUUID().slice(0, 12)}`;
	const now = new Date();

	await db.insert(stacks).values({
		id,
		slug,
		name,
		purpose,
		description,
		tier: 'community',
		forkedFromStackId: body.forkedFromStackId?.trim() || null,
		substackId: body.substackId?.trim() || null,
		createdById: locals.user.id,
		installCompose: body.installCompose?.trim() || null,
		installGuide: body.installGuide?.trim() || null,
		recommendCount: 1,
		visibilityCount: 0,
		loveCount: 0,
		downloadsCount: 0,
		usedInLabsCount: 1,
		status: 'active',
		createdAt: now,
		updatedAt: now
	});

	for (let i = 0; i < items.length; i++) {
		const item = items[i];
		await db.insert(stackItems).values({
			id: `si_${randomUUID().slice(0, 12)}`,
			stackId: id,
			projectId: item.projectId.trim(),
			role: (item.role?.trim() || 'Component').slice(0, 60),
			sortOrder: i + 1,
			notes: item.notes?.trim() || null
		});
	}

	return json({ id, slug }, { status: 201 });
};
