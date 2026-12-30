import { and, desc, eq, sql } from 'drizzle-orm';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import * as schema from './db/schema';
import { projects, stacks, user, userStackEntries } from './db/schema';

export type StackVisibility = 'private' | 'unlisted' | 'public';
export const VALID_VISIBILITIES = new Set<StackVisibility>(['private', 'unlisted', 'public']);

export function isValidVisibility(value: unknown): value is StackVisibility {
	return typeof value === 'string' && VALID_VISIBILITIES.has(value as StackVisibility);
}

export interface ProfileEntryProject {
	entryId: string;
	projectId: string;
	slug: string;
	name: string;
	tagline: string;
	sourceUrl: string;
	platforms: string[];
	usageStatus: 'running' | 'trying' | 'saved' | 'retired';
	notes: string | null;
	hardwareContext: string | null;
}

export interface ProfileEntryStack {
	entryId: string;
	stackId: string;
	slug: string;
	name: string;
	purpose: string;
	tier: 'community' | 'official';
	usageStatus: 'running' | 'trying' | 'saved' | 'retired';
	notes: string | null;
	hardwareContext: string | null;
}

export interface UserStackProfile {
	user: {
		id: string;
		name: string;
		username: string | null;
		image: string | null;
		bio: string | null;
		hardwareProfile: string | null;
		stackVisibility: StackVisibility;
	};
	projects: ProfileEntryProject[];
	stacks: ProfileEntryStack[];
}

export async function getUserStackEntriesDetailed(
	database: LibSQLDatabase<typeof schema>,
	userId: string
): Promise<{ projects: ProfileEntryProject[]; stacks: ProfileEntryStack[] }> {
	const projectRows = await database
		.select({
			entryId: userStackEntries.id,
			projectId: projects.id,
			slug: projects.slug,
			name: projects.name,
			tagline: projects.tagline,
			sourceUrl: projects.sourceUrl,
			platforms: projects.platforms,
			usageStatus: userStackEntries.usageStatus,
			notes: userStackEntries.notes,
			hardwareContext: userStackEntries.hardwareContext
		})
		.from(userStackEntries)
		.innerJoin(projects, eq(userStackEntries.projectId, projects.id))
		.where(and(eq(userStackEntries.userId, userId), eq(projects.status, 'active')))
		.orderBy(desc(userStackEntries.updatedAt));

	const stackRows = await database
		.select({
			entryId: userStackEntries.id,
			stackId: stacks.id,
			slug: stacks.slug,
			name: stacks.name,
			purpose: stacks.purpose,
			tier: stacks.tier,
			usageStatus: userStackEntries.usageStatus,
			notes: userStackEntries.notes,
			hardwareContext: userStackEntries.hardwareContext
		})
		.from(userStackEntries)
		.innerJoin(stacks, eq(userStackEntries.stackId, stacks.id))
		.where(and(eq(userStackEntries.userId, userId), eq(stacks.status, 'active')))
		.orderBy(desc(userStackEntries.updatedAt));

	return {
		projects: projectRows.map((r) => ({
			...r,
			platforms: JSON.parse(r.platforms) as string[]
		})),
		stacks: stackRows
	};
}

export async function getProfileByUsername(
	database: LibSQLDatabase<typeof schema>,
	username: string,
	viewerUserId?: string | null
): Promise<UserStackProfile | null> {
	const [profileUser] = await database
		.select({
			id: user.id,
			name: user.name,
			username: user.username,
			image: user.image,
			bio: user.bio,
			hardwareProfile: user.hardwareProfile,
			stackVisibility: user.stackVisibility
		})
		.from(user)
		.where(eq(user.username, username))
		.limit(1);

	if (!profileUser) return null;

	// Enforce visibility: private is owner-only; unlisted & public are accessible by link
	if (profileUser.stackVisibility === 'private' && viewerUserId !== profileUser.id) {
		return null;
	}

	const entries = await getUserStackEntriesDetailed(database, profileUser.id);
	return {
		user: profileUser,
		projects: entries.projects,
		stacks: entries.stacks
	};
}

export async function listPublicProfiles(
	database: LibSQLDatabase<typeof schema>,
	limit = 24
) {
	const rows = await database
		.select({
			id: user.id,
			name: user.name,
			username: user.username,
			image: user.image,
			bio: user.bio,
			hardwareProfile: user.hardwareProfile,
			entryCount: sql<number>`count(${userStackEntries.id})`
		})
		.from(user)
		.leftJoin(userStackEntries, eq(user.id, userStackEntries.userId))
		.where(eq(user.stackVisibility, 'public'))
		.groupBy(user.id)
		.orderBy(desc(sql`count(${userStackEntries.id})`), desc(user.trustScore))
		.limit(limit);

	return rows;
}

export async function updateUserProfile(
	database: LibSQLDatabase<typeof schema>,
	userId: string,
	updates: {
		name?: string;
		username?: string | null;
		bio?: string | null;
		hardwareProfile?: string | null;
		stackVisibility?: StackVisibility;
	}
): Promise<{ ok: true } | { ok: false; error: string }> {
	if (updates.username !== undefined && updates.username !== null) {
		const clean = updates.username.trim().toLowerCase();
		if (clean && !/^[a-z0-9_-]{2,32}$/.test(clean)) {
			return {
				ok: false,
				error: 'Handle must be 2-32 characters (lowercase letters, numbers, hyphens, underscores).'
			};
		}
		if (clean) {
			const taken = await database
				.select({ id: user.id })
				.from(user)
				.where(eq(user.username, clean))
				.limit(1);
			if (taken.length > 0 && taken[0].id !== userId) {
				return { ok: false, error: 'That handle is already taken.' };
			}
		}
		updates.username = clean || null;
	}

	await database
		.update(user)
		.set({
			...(updates.name !== undefined ? { name: updates.name.trim() || 'Builder' } : {}),
			...(updates.username !== undefined ? { username: updates.username } : {}),
			...(updates.bio !== undefined ? { bio: updates.bio?.trim() || null } : {}),
			...(updates.hardwareProfile !== undefined
				? { hardwareProfile: updates.hardwareProfile?.trim() || null }
				: {}),
			...(updates.stackVisibility !== undefined
				? { stackVisibility: updates.stackVisibility }
				: {}),
			updatedAt: new Date()
		})
		.where(eq(user.id, userId));

	return { ok: true };
}
