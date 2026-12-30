import {
	sqliteTable,
	text,
	integer,
	uniqueIndex,
	index
} from 'drizzle-orm/sqlite-core';

// Better Auth + Stacks User Profile ("The Stack")
export const user = sqliteTable('user', {
	id: text('id').primaryKey(),
	name: text('name').notNull(),
	username: text('username').unique(),
	email: text('email').notNull().unique(),
	emailVerified: integer('email_verified', { mode: 'boolean' }).notNull().default(false),
	image: text('image'),
	bio: text('bio'),
	hardwareProfile: text('hardware_profile'), // JSON string: CPU, GPU, RAM, OS, compositor
	stackVisibility: text('stack_visibility', { enum: ['private', 'unlisted', 'public'] })
		.notNull()
		.default('public'),
	role: text('role', { enum: ['user', 'moderator', 'admin'] }).notNull().default('user'),
	trustScore: integer('trust_score').notNull().default(0),
	twoFactorEnabled: integer('two_factor_enabled', { mode: 'boolean' }).default(false),
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
	updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull()
});

export const session = sqliteTable('session', {
	id: text('id').primaryKey(),
	expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
	token: text('token').notNull().unique(),
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
	updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
	ipAddress: text('ip_address'),
	userAgent: text('user_agent'),
	userId: text('user_id')
		.notNull()
		.references(() => user.id, { onDelete: 'cascade' })
});

export const twoFactor = sqliteTable(
	'two_factor',
	{
		id: text('id').primaryKey(),
		secret: text('secret').notNull(),
		backupCodes: text('backup_codes').notNull(),
		verified: integer('verified', { mode: 'boolean' }).default(false),
		failedVerificationCount: integer('failed_verification_count').default(0),
		lockedUntil: integer('locked_until', { mode: 'timestamp' }),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' })
	},
	(table) => [index('two_factor_user_idx').on(table.userId)]
);

export const account = sqliteTable('account', {
	id: text('id').primaryKey(),
	accountId: text('account_id').notNull(),
	providerId: text('provider_id').notNull(),
	userId: text('user_id')
		.notNull()
		.references(() => user.id, { onDelete: 'cascade' }),
	accessToken: text('access_token'),
	refreshToken: text('refresh_token'),
	idToken: text('id_token'),
	accessTokenExpiresAt: integer('access_token_expires_at', { mode: 'timestamp' }),
	refreshTokenExpiresAt: integer('refresh_token_expires_at', { mode: 'timestamp' }),
	scope: text('scope'),
	password: text('password'),
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
	updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull()
});

export const verification = sqliteTable('verification', {
	id: text('id').primaryKey(),
	identifier: text('identifier').notNull(),
	value: text('value').notNull(),
	expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
	createdAt: integer('created_at', { mode: 'timestamp' }),
	updatedAt: integer('updated_at', { mode: 'timestamp' })
});

// Substacks (Topic communities, including Linux Distros)
export const substacks = sqliteTable('substacks', {
	id: text('id').primaryKey(),
	slug: text('slug').notNull().unique(),
	name: text('name').notNull(),
	description: text('description').notNull(),
	cultureNotes: text('culture_notes'),
	isOfficial: integer('is_official', { mode: 'boolean' }).notNull().default(true),
	createdById: text('created_by_id').references(() => user.id, { onDelete: 'set null' }),
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull()
});

// Projects (Individual tools, repos, apps, utilities)
export const projects = sqliteTable(
	'projects',
	{
		id: text('id').primaryKey(),
		slug: text('slug').notNull().unique(),
		name: text('name').notNull(),
		tagline: text('tagline').notNull(),
		description: text('description').notNull(),
		sourceUrl: text('source_url').notNull(),
		homepageUrl: text('homepage_url'),
		creatorName: text('creator_name').notNull(),
		creatorUrl: text('creator_url').notNull(),
		claimedByUserId: text('claimed_by_user_id').references(() => user.id, {
			onDelete: 'set null'
		}),
		feedSource: text('feed_source', { enum: ['ai', 'people'] }).notNull(),
		sourceOrigin: text('source_origin').notNull().default('community'),
		externalScore: integer('external_score').notNull().default(0),
		externalRank: integer('external_rank'),
		downloadsCount: integer('downloads_count').notNull().default(0),
		substackId: text('substack_id')
			.notNull()
			.references(() => substacks.id, { onDelete: 'restrict' }),
		submittedById: text('submitted_by_id').references(() => user.id, {
			onDelete: 'set null'
		}),
		license: text('license'),
		tags: text('tags').notNull().default('[]'), // JSON string array
		platforms: text('platforms').notNull().default('[]'), // JSON string array
		hardwareNotes: text('hardware_notes'),
		installEasy: text('install_easy'),
		installRecommended: text('install_recommended'),
		installSecure: text('install_secure'),
		installManual: text('install_manual'),
		recommendCount: integer('recommend_count').notNull().default(0),
		visibilityCount: integer('visibility_count').notNull().default(0),
		loveCount: integer('love_count').notNull().default(0),
		commentCount: integer('comment_count').notNull().default(0),
		status: text('status', { enum: ['active', 'removed'] }).notNull().default('active'),
		createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
		updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull()
	},
	(table) => [
		index('projects_feed_source_idx').on(table.feedSource),
		index('projects_substack_idx').on(table.substackId)
	]
);

// Alternatives & Forks
export const projectAlternatives = sqliteTable(
	'project_alternatives',
	{
		id: text('id').primaryKey(),
		projectId: text('project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		alternativeProjectId: text('alternative_project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		reason: text('reason').notNull(),
		submittedById: text('submitted_by_id').references(() => user.id, {
			onDelete: 'set null'
		}),
		upvotes: integer('upvotes').notNull().default(0),
		createdAt: integer('created_at', { mode: 'timestamp' }).notNull()
	},
	(table) => [
		uniqueIndex('project_alternatives_pair_idx').on(
			table.projectId,
			table.alternativeProjectId
		)
	]
);

export const projectForks = sqliteTable(
	'project_forks',
	{
		id: text('id').primaryKey(),
		upstreamProjectId: text('upstream_project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		forkProjectId: text('fork_project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		forkType: text('fork_type', {
			enum: ['hard_fork', 'continuation', 'variant', 'revival']
		}).notNull(),
		summary: text('summary').notNull(),
		createdAt: integer('created_at', { mode: 'timestamp' }).notNull()
	},
	(table) => [
		uniqueIndex('project_forks_pair_idx').on(table.upstreamProjectId, table.forkProjectId)
	]
);

// Purpose-Built Stacks (Installable Collections)
export const stacks = sqliteTable('stacks', {
	id: text('id').primaryKey(),
	slug: text('slug').notNull().unique(),
	name: text('name').notNull(),
	purpose: text('purpose').notNull(),
	description: text('description').notNull(),
	tier: text('tier', { enum: ['community', 'official'] }).notNull().default('community'),
	forkedFromStackId: text('forked_from_stack_id'),
	substackId: text('substack_id').references(() => substacks.id, { onDelete: 'set null' }),
	createdById: text('created_by_id').references(() => user.id, { onDelete: 'set null' }),
	hardwareNotes: text('hardware_notes'),
	installCompose: text('install_compose'),
	installGuide: text('install_guide'),
	recommendCount: integer('recommend_count').notNull().default(0),
	visibilityCount: integer('visibility_count').notNull().default(0),
	loveCount: integer('love_count').notNull().default(0),
	usedInLabsCount: integer('used_in_labs_count').notNull().default(0),
	downloadsCount: integer('downloads_count').notNull().default(0),
	status: text('status', { enum: ['active', 'removed'] }).notNull().default('active'),
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
	updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull()
});

export const stackItems = sqliteTable('stack_items', {
	id: text('id').primaryKey(),
	stackId: text('stack_id')
		.notNull()
		.references(() => stacks.id, { onDelete: 'cascade' }),
	projectId: text('project_id')
		.notNull()
		.references(() => projects.id, { onDelete: 'cascade' }),
	role: text('role').notNull(),
	sortOrder: integer('sort_order').notNull().default(0),
	notes: text('notes')
});

// "The Stack" Personal Profiles
export const userStackEntries = sqliteTable(
	'user_stack_entries',
	{
		id: text('id').primaryKey(),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		projectId: text('project_id').references(() => projects.id, { onDelete: 'cascade' }),
		stackId: text('stack_id').references(() => stacks.id, { onDelete: 'cascade' }),
		usageStatus: text('usage_status', {
			enum: ['running', 'trying', 'saved', 'retired']
		})
			.notNull()
			.default('running'),
		notes: text('notes'),
		hardwareContext: text('hardware_context'),
		createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
		updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull()
	},
	(table) => [index('user_stack_entries_user_idx').on(table.userId)]
);

// Three Separate Voting Signals: Recommend, Increase Visibility, Love
export const signals = sqliteTable(
	'signals',
	{
		id: text('id').primaryKey(),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		targetType: text('target_type', { enum: ['project', 'stack'] }).notNull(),
		targetId: text('target_id').notNull(),
		signalType: text('signal_type', {
			enum: ['recommend', 'visibility', 'love']
		}).notNull(),
		createdAt: integer('created_at', { mode: 'timestamp' }).notNull()
	},
	(table) => [
		uniqueIndex('signals_unique_vote_idx').on(
			table.userId,
			table.targetType,
			table.targetId,
			table.signalType
		)
	]
);

// Comments
export const comments = sqliteTable(
	'comments',
	{
		id: text('id').primaryKey(),
		targetType: text('target_type', { enum: ['project', 'stack'] }).notNull(),
		targetId: text('target_id').notNull(),
		parentId: text('parent_id'),
		authorId: text('author_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		body: text('body').notNull(),
		status: text('status', { enum: ['active', 'removed'] }).notNull().default('active'),
		createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
		updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull()
	},
	(table) => [index('comments_target_idx').on(table.targetType, table.targetId)]
);

// Narrow-Rule Reports & Public Moderation Log
export const reports = sqliteTable('reports', {
	id: text('id').primaryKey(),
	reporterId: text('reporter_id')
		.notNull()
		.references(() => user.id, { onDelete: 'cascade' }),
	targetType: text('target_type', { enum: ['project', 'stack', 'comment', 'user'] }).notNull(),
	targetId: text('target_id').notNull(),
	category: text('category', {
		enum: ['spam', 'scam', 'malware', 'doxxing', 'harassment', 'platform_abuse']
	}).notNull(),
	details: text('details'),
	status: text('status', { enum: ['open', 'resolved', 'dismissed'] })
		.notNull()
		.default('open'),
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull()
});

export const modLogs = sqliteTable('mod_logs', {
	id: text('id').primaryKey(),
	moderatorId: text('moderator_id').references(() => user.id, { onDelete: 'set null' }),
	action: text('action').notNull(),
	targetType: text('target_type', { enum: ['project', 'stack', 'comment', 'user'] }).notNull(),
	targetId: text('target_id').notNull(),
	reason: text('reason').notNull(),
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull()
});
