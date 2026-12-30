import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import {
	getRankedStacks,
	isValidMetric,
	isValidWindow,
	type RankingMetric,
	type TimeWindow
} from '$lib/server/rankings';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	const rawMetric = url.searchParams.get('metric');
	const rawWindow = url.searchParams.get('window');

	const metric: RankingMetric = isValidMetric(rawMetric) ? rawMetric : 'trending';
	const window: TimeWindow = isValidWindow(rawWindow) ? rawWindow : '1m';

	const ranked = await getRankedStacks(db, { metric, window, limit: 20 });
	return json({ metric, window, stacks: ranked });
};
