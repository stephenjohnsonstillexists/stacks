import { eq } from 'drizzle-orm';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import * as schema from './db/schema';
import { stacks } from './db/schema';
import {
	RANKING_METRICS,
	TIME_WINDOWS,
	isValidMetric,
	isValidWindow,
	type RankingMetric,
	type TimeWindow
} from '$lib/rankings';

export { RANKING_METRICS, TIME_WINDOWS, isValidMetric, isValidWindow };
export type { RankingMetric, TimeWindow };

export function getWindowStartDate(window: TimeWindow, now = new Date()): Date | null {
	const dayMs = 24 * 60 * 60 * 1000;
	switch (window) {
		case '24h':
			return new Date(now.getTime() - dayMs);
		case '1w':
			return new Date(now.getTime() - 7 * dayMs);
		case '2w':
			return new Date(now.getTime() - 14 * dayMs);
		case '1m':
			return new Date(now.getTime() - 30 * dayMs);
		case '3m':
			return new Date(now.getTime() - 90 * dayMs);
		case '6m':
			return new Date(now.getTime() - 180 * dayMs);
		case '1y':
			return new Date(now.getTime() - 365 * dayMs);
		case 'all':
			return null;
	}
}

export async function getRankedStacks(
	database: LibSQLDatabase<typeof schema>,
	options: {
		metric?: RankingMetric;
		window?: TimeWindow;
		limit?: number;
		now?: Date;
	} = {}
) {
	const metric = options.metric ?? 'trending';
	const window = options.window ?? '1m';
	const limit = options.limit ?? 20;
	const now = options.now ?? new Date();
	const cutoff = getWindowStartDate(window, now);

	const rows = cutoff
		? await database
				.select()
				.from(stacks)
				.where(eq(stacks.status, 'active'))
				.then((list) => list.filter((s) => s.updatedAt >= cutoff || s.createdAt >= cutoff))
		: await database.select().from(stacks).where(eq(stacks.status, 'active'));

	const scored = rows.map((s) => {
		const ageHours = Math.max(1, (now.getTime() - s.createdAt.getTime()) / (60 * 60 * 1000));
		const popularScore =
			s.usedInLabsCount * 10 +
			s.downloadsCount * 0.35 +
			s.recommendCount * 3 +
			s.loveCount * 3 +
			s.visibilityCount * 2;
		const trendingScore =
			(s.visibilityCount * 4 +
				s.loveCount * 3 +
				s.recommendCount * 2 +
				s.downloadsCount * 0.5) /
			Math.pow(ageHours + 12, 0.45);

		return {
			...s,
			_score:
				metric === 'downloaded'
					? s.downloadsCount
					: metric === 'popular'
						? popularScore
						: metric === 'loved'
							? s.loveCount
							: metric === 'recommended'
								? s.recommendCount
								: trendingScore
		};
	});

	scored.sort((a, b) => b._score - a._score);

	return scored.slice(0, limit).map(({ _score: _, ...rest }) => rest);
}
