import { and, eq, sql } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import * as schema from './db/schema';
import { projects, signals, stacks } from './db/schema';

export type SignalTargetType = 'project' | 'stack';
export type SignalType = 'recommend' | 'visibility' | 'love';

export const VALID_TARGET_TYPES = new Set<SignalTargetType>(['project', 'stack']);
export const VALID_SIGNAL_TYPES = new Set<SignalType>(['recommend', 'visibility', 'love']);

export interface SignalCounts {
	recommendCount: number;
	visibilityCount: number;
	loveCount: number;
}

export interface ToggleSignalResult {
	active: boolean;
	targetType: SignalTargetType;
	targetId: string;
	signalType: SignalType;
	counts: SignalCounts;
}

export function isValidTargetType(value: unknown): value is SignalTargetType {
	return typeof value === 'string' && VALID_TARGET_TYPES.has(value as SignalTargetType);
}

export function isValidSignalType(value: unknown): value is SignalType {
	return typeof value === 'string' && VALID_SIGNAL_TYPES.has(value as SignalType);
}

export async function toggleSignal(
	database: LibSQLDatabase<typeof schema>,
	params: {
		userId: string;
		targetType: SignalTargetType;
		targetId: string;
		signalType: SignalType;
	}
): Promise<ToggleSignalResult | null> {
	const { userId, targetType, targetId, signalType } = params;
	const targetTable = targetType === 'project' ? projects : stacks;

	const existingTarget = await database
		.select({ id: targetTable.id })
		.from(targetTable)
		.where(eq(targetTable.id, targetId))
		.limit(1);

	if (existingTarget.length === 0) {
		return null;
	}

	const existingVote = await database
		.select({ id: signals.id })
		.from(signals)
		.where(
			and(
				eq(signals.userId, userId),
				eq(signals.targetType, targetType),
				eq(signals.targetId, targetId),
				eq(signals.signalType, signalType)
			)
		)
		.limit(1);

	let active: boolean;
	const delta = existingVote.length > 0 ? -1 : 1;

	if (existingVote.length > 0) {
		await database.delete(signals).where(eq(signals.id, existingVote[0].id));
		active = false;
	} else {
		await database.insert(signals).values({
			id: `sig_${randomUUID()}`,
			userId,
			targetType,
			targetId,
			signalType,
			createdAt: new Date()
		});
		active = true;
	}

	const updateField =
		signalType === 'recommend'
			? { recommendCount: sql`max(0, ${targetTable.recommendCount} + ${delta})` }
			: signalType === 'visibility'
				? { visibilityCount: sql`max(0, ${targetTable.visibilityCount} + ${delta})` }
				: { loveCount: sql`max(0, ${targetTable.loveCount} + ${delta})` };

	await database.update(targetTable).set(updateField).where(eq(targetTable.id, targetId));

	const [updated] = await database
		.select({
			recommendCount: targetTable.recommendCount,
			visibilityCount: targetTable.visibilityCount,
			loveCount: targetTable.loveCount
		})
		.from(targetTable)
		.where(eq(targetTable.id, targetId))
		.limit(1);

	return {
		active,
		targetType,
		targetId,
		signalType,
		counts: updated
	};
}

export async function getUserSignals(
	database: LibSQLDatabase<typeof schema>,
	userId: string
): Promise<Record<string, SignalType[]>> {
	const rows = await database
		.select({
			targetType: signals.targetType,
			targetId: signals.targetId,
			signalType: signals.signalType
		})
		.from(signals)
		.where(eq(signals.userId, userId));

	const map: Record<string, SignalType[]> = {};
	for (const row of rows) {
		const key = `${row.targetType}:${row.targetId}`;
		if (!map[key]) map[key] = [];
		map[key].push(row.signalType);
	}
	return map;
}
