import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { runIngestionPipeline, type SourceOrigin } from '$lib/server/ingestion';
import type { RequestHandler } from './$types';

const ALLOWED_SOURCES: SourceOrigin[] = ['github', 'hackernews', 'reddit', 'distrowatch', 'x'];

export const POST: RequestHandler = async ({ request, locals }) => {
	const role = (locals.user as { role?: string } | null)?.role;
	if (!locals.user || (role !== 'admin' && role !== 'moderator')) {
		return json({ error: 'Admin or moderator access required.' }, { status: 403 });
	}

	let sources: SourceOrigin[] = ALLOWED_SOURCES;
	try {
		const body = (await request.json()) as { sources?: unknown };
		if (Array.isArray(body?.sources)) {
			const filtered = body.sources.filter((s): s is SourceOrigin =>
				ALLOWED_SOURCES.includes(s as SourceOrigin)
			);
			if (filtered.length > 0) sources = filtered;
		}
	} catch {
		// Default to all sources if no body provided
	}

	const result = await runIngestionPipeline(db, sources);
	return json(result);
};
