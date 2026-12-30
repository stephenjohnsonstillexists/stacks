interface Bucket {
	timestamps: number[];
}

const buckets = new Map<string, Bucket>();

/**
 * Simple zero-dependency sliding-window rate limiter for self-hosted deployments.
 * Prevents spam floods on comments, submissions, stacks, and reports without Redis.
 */
export function checkRateLimit(
	key: string,
	limit: number,
	windowMs: number,
	now = Date.now()
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
	const cutoff = now - windowMs;
	const bucket = buckets.get(key) ?? { timestamps: [] };
	bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

	if (bucket.timestamps.length >= limit) {
		const oldest = bucket.timestamps[0] ?? now;
		const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
		buckets.set(key, bucket);
		return { allowed: false, remaining: 0, retryAfterSeconds };
	}

	bucket.timestamps.push(now);
	buckets.set(key, bucket);
	return {
		allowed: true,
		remaining: Math.max(0, limit - bucket.timestamps.length),
		retryAfterSeconds: 0
	};
}

export function resetRateLimits() {
	buckets.clear();
}
