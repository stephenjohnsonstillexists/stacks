import { and, desc, eq, sql } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import * as schema from './db/schema';
import { comments, projects, stacks, user } from './db/schema';

export type CommentTargetType = 'project' | 'stack';

export interface CommentView {
	id: string;
	targetType: CommentTargetType;
	targetId: string;
	parentId: string | null;
	body: string;
	createdAt: Date;
	author: {
		id: string;
		name: string;
		username: string | null;
		image: string | null;
	};
}

export async function listComments(
	database: LibSQLDatabase<typeof schema>,
	targetType: CommentTargetType,
	targetId: string
): Promise<CommentView[]> {
	const rows = await database
		.select({
			id: comments.id,
			targetType: comments.targetType,
			targetId: comments.targetId,
			parentId: comments.parentId,
			body: comments.body,
			createdAt: comments.createdAt,
			authorId: user.id,
			authorName: user.name,
			authorUsername: user.username,
			authorImage: user.image
		})
		.from(comments)
		.innerJoin(user, eq(comments.authorId, user.id))
		.where(
			and(
				eq(comments.targetType, targetType),
				eq(comments.targetId, targetId),
				eq(comments.status, 'active')
			)
		)
		.orderBy(desc(comments.createdAt));

	return rows.map((r) => ({
		id: r.id,
		targetType: r.targetType,
		targetId: r.targetId,
		parentId: r.parentId,
		body: r.body,
		createdAt: r.createdAt,
		author: {
			id: r.authorId,
			name: r.authorName,
			username: r.authorUsername,
			image: r.authorImage
		}
	}));
}

export async function createComment(
	database: LibSQLDatabase<typeof schema>,
	params: {
		authorId: string;
		targetType: CommentTargetType;
		targetId: string;
		body: string;
		parentId?: string | null;
	}
): Promise<CommentView | null> {
	const { authorId, targetType, targetId, parentId = null } = params;
	const trimmed = params.body.trim();
	if (!trimmed) return null;

	const targetTable = targetType === 'project' ? projects : stacks;
	const existing = await database
		.select({ id: targetTable.id })
		.from(targetTable)
		.where(eq(targetTable.id, targetId))
		.limit(1);

	if (existing.length === 0) return null;

	const id = `cmt_${randomUUID()}`;
	const now = new Date();

	await database.insert(comments).values({
		id,
		targetType,
		targetId,
		parentId,
		authorId,
		body: trimmed,
		status: 'active',
		createdAt: now,
		updatedAt: now
	});

	if (targetType === 'project') {
		await database
			.update(projects)
			.set({ commentCount: sql`${projects.commentCount} + 1` })
			.where(eq(projects.id, targetId));
	}

	const [author] = await database
		.select({ id: user.id, name: user.name, username: user.username, image: user.image })
		.from(user)
		.where(eq(user.id, authorId))
		.limit(1);

	return {
		id,
		targetType,
		targetId,
		parentId,
		body: trimmed,
		createdAt: now,
		author: author ?? { id: authorId, name: 'Builder', username: null, image: null }
	};
}
