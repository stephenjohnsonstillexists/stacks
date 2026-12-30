import { json } from '@sveltejs/kit';
import { eq, sql } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { db } from '$lib/server/db';
import { projects, substacks, user } from '$lib/server/db/schema';
import { checkRateLimit } from '$lib/server/rate-limit';
import type { RequestHandler } from './$types';

function slugify(input: string): string {
	return input
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 60);
}

function isValidHttpUrl(value: unknown): value is string {
	if (typeof value !== 'string') return false;
	try {
		const url = new URL(value.trim());
		return url.protocol === 'https:' || url.protocol === 'http:';
	} catch {
		return false;
	}
}

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return json({ error: 'Sign in to submit a project to the People Feed.' }, { status: 401 });
	}

	const rl = checkRateLimit(`submit_project:${locals.user.id}`, 10, 15 * 60 * 1000);
	if (!rl.allowed) {
		return json(
			{ error: `Submission rate limit reached. Try again in ${rl.retryAfterSeconds}s.` },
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

	const {
		name,
		tagline,
		description,
		sourceUrl,
		creatorName,
		creatorUrl,
		substackId,
		license,
		tags,
		hardwareNotes,
		installRecommended
	} = body as Record<string, unknown>;

	if (typeof name !== 'string' || name.trim().length < 2) {
		return json({ error: 'Project name is required (at least 2 characters).' }, { status: 400 });
	}
	if (typeof tagline !== 'string' || tagline.trim().length < 10) {
		return json(
			{ error: 'Add a punchy one-sentence tagline (at least 10 characters).' },
			{ status: 400 }
		);
	}
	if (!isValidHttpUrl(sourceUrl)) {
		return json({ error: 'A valid Original Source URL (http/https) is required.' }, { status: 400 });
	}
	if (typeof creatorName !== 'string' || !creatorName.trim()) {
		return json({ error: 'Creator name is required (always credit the author).' }, { status: 400 });
	}
	const resolvedCreatorUrl = isValidHttpUrl(creatorUrl) ? creatorUrl.trim() : sourceUrl.trim();

	if (typeof substackId !== 'string' || !substackId.trim()) {
		return json({ error: 'Pick a Substack category.' }, { status: 400 });
	}

	const [subExists] = await db
		.select({ id: substacks.id })
		.from(substacks)
		.where(eq(substacks.id, substackId.trim()))
		.limit(1);

	if (!subExists) {
		return json({ error: 'Selected Substack does not exist.' }, { status: 400 });
	}

	let slug = slugify(name);
	if (!slug) slug = `project-${randomUUID().slice(0, 8)}`;

	const existingSlug = await db
		.select({ id: projects.id })
		.from(projects)
		.where(eq(projects.slug, slug))
		.limit(1);

	if (existingSlug.length > 0) {
		slug = `${slug}-${randomUUID().slice(0, 5)}`;
	}

	const parsedTags =
		typeof tags === 'string'
			? tags
					.split(',')
					.map((t) => t.trim().toLowerCase().replace(/^#/, ''))
					.filter(Boolean)
					.slice(0, 6)
			: [];

	const id = `proj_${randomUUID()}`;
	const now = new Date();

	await db.insert(projects).values({
		id,
		slug,
		name: name.trim(),
		tagline: tagline.trim(),
		description:
			typeof description === 'string' && description.trim()
				? description.trim()
				: tagline.trim(),
		sourceUrl: sourceUrl.trim(),
		homepageUrl: null,
		creatorName: creatorName.trim(),
		creatorUrl: resolvedCreatorUrl,
		feedSource: 'people',
		substackId: substackId.trim(),
		submittedById: locals.user.id,
		license: typeof license === 'string' && license.trim() ? license.trim() : null,
		tags: JSON.stringify(parsedTags),
		platforms: JSON.stringify(['linux']),
		hardwareNotes:
			typeof hardwareNotes === 'string' && hardwareNotes.trim() ? hardwareNotes.trim() : null,
		installRecommended:
			typeof installRecommended === 'string' && installRecommended.trim()
				? installRecommended.trim()
				: null,
		recommendCount: 1,
		visibilityCount: 0,
		loveCount: 0,
		commentCount: 0,
		status: 'active',
		createdAt: now,
		updatedAt: now
	});

	// Reward human submissions with trust score
	await db
		.update(user)
		.set({ trustScore: sql`${user.trustScore} + 5` })
		.where(eq(user.id, locals.user.id));

	return json({ id, slug }, { status: 201 });
};
