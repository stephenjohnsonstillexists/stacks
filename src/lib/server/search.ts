import { and, desc, eq, inArray } from 'drizzle-orm';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import { matchesHardware } from '$lib/platforms';
import * as schema from './db/schema';
import {
	projectAlternatives,
	projects,
	stackItems,
	stacks,
	substacks,
	user,
	userStackEntries
} from './db/schema';

export interface SearchToolsParams {
	query?: string;
	platform?: string;
	hardware?: string;
	category?: string;
	usedByBuildersRunning?: string;
	limit?: number;
}

export interface SearchToolResult {
	id: string;
	slug: string;
	name: string;
	tagline: string;
	sourceUrl: string;
	creatorName: string;
	creatorUrl: string;
	category: string;
	categorySlug: string;
	license: string | null;
	platforms: string[];
	tags: string[];
	hardwareNotes: string | null;
	signals: {
		recommend: number;
		visibility: number;
		love: number;
	};
	install: {
		easy: string | null;
		recommended: string | null;
		secure: string | null;
		manual: string | null;
	};
}

export async function searchTools(
	database: LibSQLDatabase<typeof schema>,
	params: SearchToolsParams = {}
): Promise<SearchToolResult[]> {
	const limit = Math.min(50, Math.max(1, params.limit ?? 15));
	const platform = params.platform?.trim().toLowerCase() || '';
	const hardware = params.hardware?.trim().toLowerCase() || '';
	const category = params.category?.trim().toLowerCase() || '';
	const coToolSlug = params.usedByBuildersRunning?.trim().toLowerCase() || '';
	const tokens = (params.query ?? '')
		.toLowerCase()
		.split(/\s+/)
		.map((t) => t.trim())
		.filter((t) => t.length > 0);

	// Optional co-usage filter: find tools run by builders who also run `coToolSlug`
	let coProjectIds: Set<string> | null = null;
	if (coToolSlug) {
		const [targetProj] = await database
			.select({ id: projects.id })
			.from(projects)
			.where(eq(projects.slug, coToolSlug))
			.limit(1);

		if (!targetProj) return [];

		const builderRows = await database
			.select({ userId: userStackEntries.userId })
			.from(userStackEntries)
			.innerJoin(user, eq(userStackEntries.userId, user.id))
			.where(
				and(
					eq(userStackEntries.projectId, targetProj.id),
					eq(user.stackVisibility, 'public')
				)
			);

		const builderIds = [...new Set(builderRows.map((b) => b.userId))];
		if (builderIds.length === 0) return [];

		const peerEntries = await database
			.select({ projectId: userStackEntries.projectId })
			.from(userStackEntries)
			.where(inArray(userStackEntries.userId, builderIds));

		coProjectIds = new Set(
			peerEntries
				.map((e) => e.projectId)
				.filter((id): id is string => Boolean(id) && id !== targetProj.id)
		);
	}

	const rows = await database
		.select({
			project: projects,
			categoryName: substacks.name,
			categorySlug: substacks.slug
		})
		.from(projects)
		.innerJoin(substacks, eq(projects.substackId, substacks.id))
		.where(eq(projects.status, 'active'));

	const scored = rows
		.map((r) => {
			const parsedPlatforms = JSON.parse(r.project.platforms) as string[];
			const parsedTags = JSON.parse(r.project.tags) as string[];
			return {
				...r,
				parsedPlatforms,
				parsedTags
			};
		})
		.filter((r) => {
			if (coProjectIds && !coProjectIds.has(r.project.id)) return false;
			if (category && r.categorySlug.toLowerCase() !== category) return false;
			if (platform && !r.parsedPlatforms.some((p) => p.toLowerCase() === platform)) return false;
			if (
				hardware &&
				!matchesHardware(
					{
						hardwareNotes: r.project.hardwareNotes,
						description: r.project.description,
						tagline: r.project.tagline,
						tags: r.parsedTags,
						platforms: r.parsedPlatforms
					},
					hardware
				)
			) {
				return false;
			}
			return true;
		})
		.map((r) => {
			let textScore = 0;
			if (tokens.length > 0) {
				const nameLow = r.project.name.toLowerCase();
				const slugLow = r.project.slug.toLowerCase();
				const tagStr = r.parsedTags.join(' ').toLowerCase();
				const bodyStr = `${r.project.tagline} ${r.project.description} ${r.project.hardwareNotes ?? ''} ${r.categoryName} ${r.project.creatorName}`.toLowerCase();

				for (const tok of tokens) {
					if (nameLow === tok || slugLow === tok) textScore += 20;
					else if (nameLow.includes(tok)) textScore += 10;
					else if (tagStr.includes(tok)) textScore += 6;
					else if (bodyStr.includes(tok)) textScore += 3;
					else return null; // require all query tokens to match
				}
			}

			const signalScore =
				r.project.visibilityCount * 0.2 +
				r.project.recommendCount * 0.15 +
				r.project.loveCount * 0.15;

			return {
				score: textScore + signalScore,
				item: {
					id: r.project.id,
					slug: r.project.slug,
					name: r.project.name,
					tagline: r.project.tagline,
					sourceUrl: r.project.sourceUrl,
					creatorName: r.project.creatorName,
					creatorUrl: r.project.creatorUrl,
					category: r.categoryName,
					categorySlug: r.categorySlug,
					license: r.project.license,
					platforms: r.parsedPlatforms,
					tags: r.parsedTags,
					hardwareNotes: r.project.hardwareNotes,
					signals: {
						recommend: r.project.recommendCount,
						visibility: r.project.visibilityCount,
						love: r.project.loveCount
					},
					install: {
						easy: r.project.installEasy,
						recommended: r.project.installRecommended,
						secure: r.project.installSecure,
						manual: r.project.installManual
					}
				} satisfies SearchToolResult
			};
		})
		.filter((x): x is { score: number; item: SearchToolResult } => x !== null)
		.sort((a, b) => b.score - a.score)
		.slice(0, limit);

	return scored.map((s) => s.item);
}

export async function getToolEcosystem(
	database: LibSQLDatabase<typeof schema>,
	slug: string
) {
	const [row] = await database
		.select({
			project: projects,
			categoryName: substacks.name,
			categorySlug: substacks.slug
		})
		.from(projects)
		.innerJoin(substacks, eq(projects.substackId, substacks.id))
		.where(and(eq(projects.slug, slug), eq(projects.status, 'active')))
		.limit(1);

	if (!row) return null;

	const alternatives = await database
		.select({
			slug: projects.slug,
			name: projects.name,
			reason: projectAlternatives.reason,
			upvotes: projectAlternatives.upvotes
		})
		.from(projectAlternatives)
		.innerJoin(projects, eq(projectAlternatives.alternativeProjectId, projects.id))
		.where(eq(projectAlternatives.projectId, row.project.id))
		.orderBy(desc(projectAlternatives.upvotes));

	const usedInStacks = await database
		.select({
			slug: stacks.slug,
			name: stacks.name,
			tier: stacks.tier,
			role: stackItems.role
		})
		.from(stackItems)
		.innerJoin(stacks, eq(stackItems.stackId, stacks.id))
		.where(eq(stackItems.projectId, row.project.id));

	return {
		slug: row.project.slug,
		name: row.project.name,
		tagline: row.project.tagline,
		description: row.project.description,
		sourceUrl: row.project.sourceUrl,
		creatorName: row.project.creatorName,
		creatorUrl: row.project.creatorUrl,
		category: row.categoryName,
		license: row.project.license,
		platforms: JSON.parse(row.project.platforms) as string[],
		tags: JSON.parse(row.project.tags) as string[],
		hardwareNotes: row.project.hardwareNotes,
		signals: {
			recommend: row.project.recommendCount,
			visibility: row.project.visibilityCount,
			love: row.project.loveCount
		},
		install: {
			easy: row.project.installEasy,
			recommended: row.project.installRecommended,
			secure: row.project.installSecure,
			manual: row.project.installManual
		},
		alternatives,
		usedInStacks
	};
}
