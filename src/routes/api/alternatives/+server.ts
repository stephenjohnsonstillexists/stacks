import { json } from '@sveltejs/kit';
import { randomUUID } from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { projectAlternatives, projects } from '$lib/server/db/schema';
import { checkRateLimit } from '$lib/server/rate-limit';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return json({ error: 'Sign in to suggest an alternative.' }, { status: 401 });
	}

	const rl = checkRateLimit(`alt:${locals.user.id}`, 15, 10 * 60 * 1000);
	if (!rl.allowed) {
		return json(
			{ error: `Slow down a bit. Try again in ${rl.retryAfterSeconds}s.` },
			{ status: 429 }
		);
	}

	let body: { projectId?: string; alternativeProjectId?: string; reason?: string };
	try {
		body = await request.json();
	} catch {
		return json({ error: 'Invalid JSON body.' }, { status: 400 });
	}

	const projectId = body.projectId?.trim() ?? '';
	const altId = body.alternativeProjectId?.trim() ?? '';
	const reason = body.reason?.trim() ?? '';

	if (!projectId || !altId) {
		return json({ error: 'Both projectId and alternativeProjectId are required.' }, { status: 400 });
	}
	if (projectId === altId) {
		return json({ error: 'A tool cannot be an alternative to itself.' }, { status: 400 });
	}
	if (reason.length < 8 || reason.length > 220) {
		return json(
			{ error: 'Please provide a concise differentiator (8 to 220 characters).' },
			{ status: 400 }
		);
	}

	const [altProject] = await db
		.select({
			id: projects.id,
			slug: projects.slug,
			name: projects.name,
			tagline: projects.tagline,
			license: projects.license,
			platforms: projects.platforms
		})
		.from(projects)
		.where(and(eq(projects.id, altId), eq(projects.status, 'active')))
		.limit(1);

	if (!altProject) {
		return json({ error: 'Selected alternative tool was not found.' }, { status: 404 });
	}

	const existing = await db
		.select({ id: projectAlternatives.id })
		.from(projectAlternatives)
		.where(
			and(
				eq(projectAlternatives.projectId, projectId),
				eq(projectAlternatives.alternativeProjectId, altId)
			)
		)
		.limit(1);

	if (existing.length > 0) {
		return json({ error: 'This alternative is already listed for this tool.' }, { status: 409 });
	}

	const id = `alt_${randomUUID().slice(0, 12)}`;
	await db.insert(projectAlternatives).values({
		id,
		projectId,
		alternativeProjectId: altId,
		reason,
		submittedById: locals.user.id,
		upvotes: 1,
		createdAt: new Date()
	});

	return json(
		{
			alternative: {
				id,
				reason,
				upvotes: 1,
				altId: altProject.id,
				altSlug: altProject.slug,
				altName: altProject.name,
				altTagline: altProject.tagline,
				altLicense: altProject.license,
				altPlatforms: JSON.parse(altProject.platforms) as string[]
			}
		},
		{ status: 201 }
	);
};
