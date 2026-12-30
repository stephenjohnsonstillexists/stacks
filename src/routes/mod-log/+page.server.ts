import { desc, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { modLogs, user } from '$lib/server/db/schema';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const entries = await db
		.select({
			id: modLogs.id,
			action: modLogs.action,
			targetType: modLogs.targetType,
			targetId: modLogs.targetId,
			reason: modLogs.reason,
			createdAt: modLogs.createdAt,
			moderatorUsername: user.username,
			moderatorName: user.name
		})
		.from(modLogs)
		.leftJoin(user, eq(modLogs.moderatorId, user.id))
		.orderBy(desc(modLogs.createdAt))
		.limit(100);

	return { entries };
};
