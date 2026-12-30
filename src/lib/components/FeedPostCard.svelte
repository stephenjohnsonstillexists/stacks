<script lang="ts">
	import AddToStackButton from '$lib/components/AddToStackButton.svelte';
	import AvatarBadge from '$lib/components/AvatarBadge.svelte';
	import SignalBar from '$lib/components/SignalBar.svelte';
	import type { CommentView } from '$lib/server/comments';
	import type { UsageStatus } from '$lib/server/my-stack';
	import type { SignalType } from '$lib/server/signals';

	interface FeedProject {
		id: string;
		slug: string;
		name: string;
		tagline: string;
		sourceUrl: string;
		creatorName: string;
		creatorUrl: string;
		feedSource: 'ai' | 'people';
		sourceOrigin: string;
		externalRank: number | null;
		license: string | null;
		tags: string[];
		substackName: string;
		substackSlug: string;
		submitterName: string | null;
		submitterUsername: string | null;
		recommendCount: number;
		visibilityCount: number;
		loveCount: number;
		commentCount: number;
		createdAt: Date | string;
	}

	interface Props {
		project: FeedProject;
		activeSignals: SignalType[];
		myStackStatus: UsageStatus | null;
		isSignedIn: boolean;
		categoryHref: string;
	}

	let { project, activeSignals, myStackStatus, isSignedIn, categoryHref }: Props = $props();

	let commentsOpen = $state(false);
	let loadingComments = $state(false);
	let loadedComments = $state<CommentView[] | null>(null);
	let replyText = $state('');
	let submitting = $state(false);
	let replyError = $state('');
	let authPrompt = $state(false);
	let countDelta = $state(0);

	let displayCommentCount = $derived(project.commentCount + countDelta);

	function timeAgo(value: Date | string): string {
		const date = typeof value === 'string' ? new Date(value) : value;
		const diffMins = Math.max(1, Math.floor((Date.now() - date.getTime()) / 60000));
		if (diffMins < 60) return `${diffMins}m`;
		const diffHours = Math.floor(diffMins / 60);
		if (diffHours < 24) return `${diffHours}h`;
		const diffDays = Math.floor(diffHours / 24);
		return `${diffDays}d`;
	}

	async function toggleComments() {
		commentsOpen = !commentsOpen;
		if (commentsOpen && loadedComments === null) {
			await fetchComments();
		}
	}

	async function fetchComments() {
		loadingComments = true;
		try {
			const res = await fetch(
				`/api/comments?targetType=project&targetId=${encodeURIComponent(project.id)}`
			);
			if (res.ok) {
				const data = await res.json();
				loadedComments = data.comments;
			}
		} finally {
			loadingComments = false;
		}
	}

	async function submitReply(event: SubmitEvent) {
		event.preventDefault();
		replyError = '';
		const trimmed = replyText.trim();
		if (!trimmed) return;

		if (!isSignedIn) {
			authPrompt = true;
			return;
		}

		submitting = true;
		try {
			const res = await fetch('/api/comments', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					targetType: 'project',
					targetId: project.id,
					text: trimmed
				})
			});

			if (res.status === 401) {
				authPrompt = true;
				return;
			}

			const payload = await res.json();
			if (!res.ok) {
				replyError = payload.error ?? 'Could not post comment.';
				return;
			}

			replyText = '';
			countDelta += 1;
			if (loadedComments === null) {
				await fetchComments();
			} else {
				loadedComments = [payload.comment, ...loadedComments];
			}
			commentsOpen = true;
		} catch {
			replyError = 'Network error while posting.';
		} finally {
			submitting = false;
		}
	}
</script>

<article
	class="group rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-strong)]"
>
	<div class="flex items-stretch gap-3.5">
		<!-- Left Avatar Column (X-style) -->
		<div class="shrink-0 pt-0.5">
			{#if project.feedSource === 'people' && project.submitterName}
				{#if project.submitterUsername}
					<a href="/u/{project.submitterUsername}" aria-label={project.submitterName}>
						<AvatarBadge name={project.submitterName} size="md" />
					</a>
				{:else}
					<AvatarBadge name={project.submitterName} size="md" />
				{/if}
			{:else}
				<span
					class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--accent)] bg-[var(--accent-soft)] text-[11px] font-bold text-[var(--accent)]"
				>
					AI
				</span>
			{/if}
		</div>

		<!-- Main X-style Post Body -->
		<div class="min-w-0 flex-1">
			<!-- Author & Meta Header -->
			<div class="flex flex-wrap items-center justify-between gap-2 text-xs">
				<div class="flex flex-wrap items-center gap-1.5">
					{#if project.feedSource === 'people' && project.submitterName}
						{#if project.submitterUsername}
							<a
								href="/u/{project.submitterUsername}"
								class="font-semibold text-[var(--text-primary)] hover:underline"
							>
								{project.submitterName}
							</a>
							<span class="font-mono text-[var(--text-muted)]">@{project.submitterUsername}</span>
						{:else}
							<span class="font-semibold text-[var(--text-primary)]">{project.submitterName}</span>
						{/if}
					{:else}
						<span class="font-semibold text-[var(--text-primary)]">Stacks AI</span>
						<span class="font-mono text-[var(--text-muted)]">
							@{project.sourceOrigin !== 'community' ? project.sourceOrigin : 'ai'}
						</span>
					{/if}
					<span class="text-[var(--text-muted)]">&middot; {timeAgo(project.createdAt)}</span>
				</div>

				<div class="flex items-center gap-1.5">
					{#if project.sourceOrigin === 'distrowatch' && project.externalRank}
						<span class="rounded-full border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-[10px] font-mono font-semibold text-amber-400">
							DistroWatch #{project.externalRank}
						</span>
					{/if}
					<a
						href={categoryHref}
						class="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
					>
						{project.substackName}
					</a>
				</div>
			</div>

			<!-- Post Text -->
			<div class="mt-1.5">
				<h2 class="text-base font-semibold tracking-tight">
					<a
						href="/projects/{project.slug}"
						class="text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors"
					>
						{project.name}
					</a>
				</h2>
				<p class="mt-0.5 text-sm leading-relaxed text-[var(--text-secondary)]">
					{project.tagline}
				</p>
			</div>

			<!-- Embedded Link / Source Card (X Link-Card Style) -->
			<div
				class="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-xs"
			>
				<div class="flex flex-wrap items-center gap-2 text-[var(--text-muted)]">
					<span>
						by
						<a
							href={project.creatorUrl}
							target="_blank"
							rel="noopener noreferrer"
							class="text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline decoration-[var(--border-strong)]"
						>
							{project.creatorName}
						</a>
					</span>
					{#if project.license}
						<span>&middot; {project.license}</span>
					{/if}
					{#each project.tags.slice(0, 4) as tag}
						<span class="text-[11px] text-[var(--text-muted)]">#{tag}</span>
					{/each}
				</div>

				<div class="flex items-center gap-2">
					<a
						href="/projects/{project.slug}"
						class="text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
					>
						Install &amp; Alts
					</a>
					<a
						href={project.sourceUrl}
						target="_blank"
						rel="noopener noreferrer"
						class="rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
					>
						Source -&gt;
					</a>
				</div>
			</div>

			<!-- X-style Action Bar (Click to view comments + Add to My Stack) -->
			<div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
				<button
					type="button"
					onclick={toggleComments}
					aria-expanded={commentsOpen}
					class="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-2 py-1 -ml-2 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						class="h-3.5 w-3.5"
						aria-hidden="true"
					>
						<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
					</svg>
					<span class="font-mono">{displayCommentCount}</span>
					<span class="text-[11px] text-[var(--text-muted)]">
						{commentsOpen ? 'Hide comments' : 'View comments'}
					</span>
				</button>

				<AddToStackButton
					targetType="project"
					targetId={project.id}
					initialStatus={myStackStatus}
					{isSignedIn}
					compact
				/>
			</div>

			<!-- Expandable Inline Comments Thread -->
			{#if commentsOpen}
				<div class="mt-2.5 space-y-2 border-t border-[var(--border-subtle)] pt-2.5">
					{#if loadingComments}
						<p class="text-xs text-[var(--text-muted)]">Loading comments...</p>
					{:else if loadedComments && loadedComments.length > 0}
						{#each loadedComments as c}
							<div class="flex items-start gap-2 rounded-[var(--radius-sm)] bg-[var(--bg-base)] p-2.5 text-xs">
								<AvatarBadge name={c.author.name} size="xs" />
								<div class="min-w-0 flex-1">
									<div class="flex items-center gap-1.5">
										<span class="font-medium text-[var(--text-primary)]">
											{c.author.username ? `@${c.author.username}` : c.author.name}
										</span>
										<span class="text-[10px] text-[var(--text-muted)]">
											{timeAgo(c.createdAt)}
										</span>
									</div>
									<p class="mt-0.5 whitespace-pre-wrap text-[var(--text-secondary)]">
										{c.body}
									</p>
								</div>
							</div>
						{/each}
					{:else}
						<p class="text-xs text-[var(--text-muted)]">No comments yet. Drop the first take below.</p>
					{/if}
				</div>
			{/if}

			<!-- Bottom Inline Reply / Comment Box -->
			<form onsubmit={submitReply} class="mt-2.5 flex items-center gap-2 border-t border-[var(--border-subtle)] pt-2.5">
				<label for="reply-{project.id}" class="sr-only">Leave a comment on {project.name}</label>
				<input
					id="reply-{project.id}"
					type="text"
					bind:value={replyText}
					placeholder={isSignedIn ? 'Post a reply...' : 'Sign in to post a reply...'}
					class="min-w-0 flex-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
				/>
				<button
					type="submit"
					disabled={submitting || !replyText.trim()}
					class="shrink-0 rounded-full bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-40 cursor-pointer"
				>
					{submitting ? '...' : 'Reply'}
				</button>
			</form>

			{#if authPrompt}
				<p class="mt-1.5 text-[11px] text-[var(--text-secondary)]" role="status">
					<a href="/auth" class="text-[var(--accent)] underline">Sign in</a> to post a reply.
				</p>
			{/if}
			{#if replyError}
				<p class="mt-1.5 text-[11px] text-rose-400" role="alert">{replyError}</p>
			{/if}
		</div>

		<!-- Centered Vertical Icon-Only 3-Signal Right Rail -->
		<div class="flex shrink-0 items-center border-l border-[var(--border-subtle)] pl-3">
			<SignalBar
				targetType="project"
				targetId={project.id}
				initialCounts={{
					recommendCount: project.recommendCount,
					visibilityCount: project.visibilityCount,
					loveCount: project.loveCount
				}}
				initialActive={activeSignals}
				{isSignedIn}
			/>
		</div>
	</div>
</article>
