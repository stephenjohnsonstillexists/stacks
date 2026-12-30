export type RankingMetric =
	| 'trending'
	| 'popular'
	| 'downloaded'
	| 'loved'
	| 'recommended';

export type TimeWindow = '24h' | '1w' | '2w' | '1m' | '3m' | '6m' | '1y' | 'all';

export const RANKING_METRICS: { value: RankingMetric; label: string }[] = [
	{ value: 'trending', label: 'Trending Now' },
	{ value: 'popular', label: 'Most Popular' },
	{ value: 'downloaded', label: 'Most Downloaded' },
	{ value: 'loved', label: 'Most Loved' },
	{ value: 'recommended', label: 'Most Recommended' }
];

export const TIME_WINDOWS: { value: TimeWindow; label: string }[] = [
	{ value: '24h', label: '24 Hours' },
	{ value: '1w', label: '1 Week' },
	{ value: '2w', label: '2 Weeks' },
	{ value: '1m', label: '1 Month' },
	{ value: '3m', label: '3 Months' },
	{ value: '6m', label: '6 Months' },
	{ value: '1y', label: '1 Year' },
	{ value: 'all', label: 'All Time' }
];

export function isValidMetric(v: unknown): v is RankingMetric {
	return typeof v === 'string' && RANKING_METRICS.some((m) => m.value === v);
}

export function isValidWindow(v: unknown): v is TimeWindow {
	return typeof v === 'string' && TIME_WINDOWS.some((w) => w.value === v);
}
