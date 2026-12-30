import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { searchTools } from '$lib/server/search';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	const q = url.searchParams.get('q') ?? '';
	const platform = url.searchParams.get('platform') ?? '';
	const hw = url.searchParams.get('hw') ?? '';
	const category = url.searchParams.get('category') ?? '';
	const usedWith = url.searchParams.get('usedWith') ?? '';
	const limitRaw = Number(url.searchParams.get('limit') ?? '20');
	const limit = Number.isFinite(limitRaw) ? limitRaw : 20;

	const results = await searchTools(db, {
		query: q,
		platform,
		hardware: hw,
		category,
		usedByBuildersRunning: usedWith,
		limit
	});

	return json({
		query: q,
		filters: {
			platform: platform || null,
			hardware: hw || null,
			category: category || null,
			usedWith: usedWith || null
		},
		count: results.length,
		results
	});
};
