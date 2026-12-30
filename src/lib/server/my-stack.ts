import { and, eq, sql } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import * as schema from './db/schema';
import { projects, stacks, userStackEntries } from './db/schema';

export type UsageStatus = 'running' | 'trying' | 'saved' | 'retired';
export const VALID_USAGE_STATUSES = new Set<UsageStatus>([
	'running',
	'trying',
	'saved',
	'retired'
]);

export function isValidUsageStatus(value: unknown): value is UsageStatus {
	return typeof value === 'string' && VALID_USAGE_STATUSES.has(value as UsageStatus);
}

export async function getUserStackMap(
	database: LibSQLDatabase<typeof schema>,
	userId: string
): Promise<Record<string, UsageStatus>> {
	const rows = await database
		.select({
			projectId: userStackEntries.projectId,
			stackId: userStackEntries.stackId,
			usageStatus: userStackEntries.usageStatus
		})
		.from(userStackEntries)
		.where(eq(userStackEntries.userId, userId));

	const map: Record<string, UsageStatus> = {};
	for (const row of rows) {
		if (row.projectId) map[`project:${row.projectId}`] = row.usageStatus;
		if (row.stackId) map[`stack:${row.stackId}`] = row.usageStatus;
	}
	return map;
}

export async function upsertUserStackEntry(
	database: LibSQLDatabase<typeof schema>,
	params: {
		userId: string;
		targetType: 'project' | 'stack';
		targetId: string;
		usageStatus: UsageStatus;
		notes?: string | null;
	}
): Promise<{ saved: true; usageStatus: UsageStatus } | null> {
	const { userId, targetType, targetId, usageStatus, notes = null } = params;
	const targetTable = targetType === 'project' ? projects : stacks;

	const targetExists = await database
		.select({ id: targetTable.id })
		.from(targetTable)
		.where(eq(targetTable.id, targetId))
		.limit(1);

	if (targetExists.length === 0) return null;

	const matchCol =
		targetType === 'project' ? userStackEntries.projectId : userStackEntries.stackId;

	const existing = await database
		.select({ id: userStackEntries.id })
		.from(userStackEntries)
		.where(and(eq(userStackEntries.userId, userId), eq(matchCol, targetId)))
		.limit(1);

	const now = new Date();

	if (existing.length > 0) {
		await database
			.update(userStackEntries)
			.set({
				usageStatus,
				...(notes !== null ? { notes } : {}),
				updatedAt: now
			})
			.where(eq(userStackEntries.id, existing[0].id));
	} else {
		await database.insert(userStackEntries).values({
			id: `use_${randomUUID()}`,
			userId,
			projectId: targetType === 'project' ? targetId : null,
			stackId: targetType === 'stack' ? targetId : null,
			usageStatus,
			notes,
			createdAt: now,
			updatedAt: now
		});

		if (targetType === 'stack') {
			await database
				.update(stacks)
				.set({ usedInLabsCount: sql`${stacks.usedInLabsCount} + 1` })
				.where(eq(stacks.id, targetId));
		}
	}

	return { saved: true, usageStatus };
}

export async function removeUserStackEntry(
	database: LibSQLDatabase<typeof schema>,
	params: {
		userId: string;
		targetType: 'project' | 'stack';
		targetId: string;
	}
): Promise<{ removed: boolean }> {
	const { userId, targetType, targetId } = params;
	const matchCol =
		targetType === 'project' ? userStackEntries.projectId : userStackEntries.stackId;

	const existing = await database
		.select({ id: userStackEntries.id })
		.from(userStackEntries)
		.where(and(eq(userStackEntries.userId, userId), eq(matchCol, targetId)))
		.limit(1);

	if (existing.length === 0) {
		return { removed: false };
	}

	await database.delete(userStackEntries).where(eq(userStackEntries.id, existing[0].id));

	if (targetType === 'stack') {
		await database
			.update(stacks)
			.set({ usedInLabsCount: sql`max(0, ${stacks.usedInLabsCount} - 1)` })
			.where(eq(stacks.id, targetId));
	}

	return { removed: true };
}
