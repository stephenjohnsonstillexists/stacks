<script lang="ts">
	import { goto } from '$app/navigation';
	import AddToStackButton from '$lib/components/AddToStackButton.svelte';
	import AvatarBadge from '$lib/components/AvatarBadge.svelte';
	import PlatformIcons from '$lib/components/PlatformIcons.svelte';
	import SignalBar from '$lib/components/SignalBar.svelte';
	import { getDirectDownload, trackDownload } from '$lib/downloads';
	import type { CommentView } from '$lib/server/comments';
	import type { UsageStatus } from '$lib/server/my-stack';
	import type { SignalType } from '$lib/server/signals';

	interface FeedProject {
		id: string;
		slug: string;
		name: string;
		tagline: string;
		sourceUrl: string;
		homepageUrl?: string | null;
		creatorName: string;
		creatorUrl: string;
		feedSource: 'ai' | 'people';
		sourceOrigin: string;
		externalRank: number | null;
		license: string | null;
		tags: string[];
		platforms: string[];
		substackName: string;
		substackSlug: string;
		submitterName: string | null;
		submitterUsername: string | null;
		submitterImage?: string | null;
		recommendCount: number;
		visibilityCount: number;
		loveCount: number;
		commentCount: number;
		altCount?: number;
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
	let directDownload = $derived(getDirectDownload(project));

	function timeAgo(value: Date | string): string {
		const date = typeof value === 'string' ? new Date(value) : value;
		const diffMins = Math.max(1, Math.floor((Date.now() - date.getTime()) / 60000));
		if (diffMins < 60) return `${diffMins}m`;
		const diffHours = Math.floor(diffMins / 60);
		if (diffHours < 24) return `${diffHours}h`;
		const diffDays = Math.floor(diffHours / 24);
		return `${diffDays}d`;
	}

	function handleCardClick(event: MouseEvent) {
		const target = event.target as HTMLElement | null;
		if (!target) return;
		if (target.closest('a, button, input, textarea, select, form, label')) return;
		if (window.getSelection()?.toString()) return;
		goto(`/projects/${project.slug}`);
	}

	function handlePointerMove(event: PointerEvent) {
		const el = event.currentTarget as HTMLElement | null;
		if (!el) return;
		const rect = el.getBoundingClientRect();
		el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
		el.style.setProperty('--my', `${event.clientY - rect.top}px`);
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

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<article
	onclick={handleCardClick}
	onpointermove={handlePointerMove}
	class="stacks-gloss-card group cursor-pointer rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 hover:border-[var(--border-strong)]"
>
	<div class="flex items-stretch gap-3">
		<!-- X-Style Left Profile Picture Gutter + Tool-First Body -->
		<div class="flex min-w-0 flex-1 items-start gap-2.5">
			<!-- Top-Left Circular Profile Picture -->
			<div class="shrink-0 pt-0.5">
				{#if project.feedSource === 'people' && project.submitterName}
					{#if project.submitterUsername}
						<a href="/u/{project.submitterUsername}" aria-label={project.submitterName}>
							<AvatarBadge name={project.submitterName} image={project.submitterImage} size="lg" />
						</a>
					{:else}
						<AvatarBadge name={project.submitterName} image={project.submitterImage} size="lg" />
					{/if}
				{:else}
					<span
						title="Stacks AI Feed"
						class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)]"
					>
						AI
					</span>
				{/if}
			</div>

			<!-- Right Content Column (aligned cleanly next to avatar, X-style) -->
			<div class="min-w-0 flex-1">
				<!-- Row 1: Display Name @username · time + Source + [+] Add to My Stack -->
				<div class="flex items-center justify-between gap-2">
					<div class="flex min-w-0 flex-wrap items-baseline gap-1.5 text-xs leading-tight">
						{#if project.feedSource === 'people' && project.submitterName}
							{#if project.submitterUsername}
								<a
									href="/u/{project.submitterUsername}"
									class="truncate font-bold text-[var(--text-primary)] hover:underline"
								>
									{project.submitterName}
								</a>
								<a
									href="/u/{project.submitterUsername}"
									class="truncate text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
								>
									@{project.submitterUsername}
								</a>
							{:else}
								<span class="truncate font-bold text-[var(--text-primary)]">
									{project.submitterName}
								</span>
							{/if}
						{:else}
							<span class="font-bold text-[var(--text-primary)]">Stacks AI</span>
							<span class="text-[var(--text-muted)]">
								@{project.sourceOrigin !== 'community' ? project.sourceOrigin : 'ai'}
							</span>
						{/if}
						<span class="text-[var(--text-muted)]">&middot; {timeAgo(project.createdAt)}</span>
					</div>

					<div class="flex shrink-0 items-center gap-1.5">
						{#if directDownload}
							<a
								href={directDownload.url}
								target="_blank"
								rel="noopener noreferrer"
								onclick={() => trackDownload('project', project.id)}
								title={directDownload.label}
								aria-label="{directDownload.label} for {project.name}"
								class="inline-flex h-6 w-6 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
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
									<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
									<polyline points="7 10 12 15 17 10" />
									<line x1="12" y1="15" x2="12" y2="3" />
								</svg>
							</a>
						{/if}
						<a
							href={project.sourceUrl}
							target="_blank"
							rel="noopener noreferrer"
							class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
						>
							Source -&gt;
						</a>
						<AddToStackButton
							targetType="project"
							targetId={project.id}
							initialStatus={myStackStatus}
							{isSignedIn}
							iconOnly
						/>
					</div>
				</div>

				<!-- Row 2: creator / ToolName + DW Rank + Category -->
				<div class="mt-0.5 flex flex-wrap items-center gap-1.5">
					<h2 class="truncate text-sm font-semibold tracking-tight">
						<a
							href={project.creatorUrl}
							target="_blank"
							rel="noopener noreferrer"
							class="font-normal text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
						>
							{project.creatorName}
						</a>
						<span class="mx-0.5 text-[var(--text-muted)]">/</span>
						<a
							href="/projects/{project.slug}"
							class="text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors"
						>
							{project.name}
						</a>
					</h2>

					{#if project.sourceOrigin === 'distrowatch' && project.externalRank}
						<span class="rounded border border-amber-500/30 bg-amber-500/15 px-1.5 py-0 text-[10px] font-mono font-semibold text-amber-400">
							DW #{project.externalRank}
						</span>
					{/if}

					<a
						href={categoryHref}
						class="text-[10px] text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
					>
						&middot; {project.substackName}
					</a>
				</div>

				<!-- Row 3: Crisp Tool Summary -->
				<p class="mt-1 line-clamp-2 text-xs leading-snug text-[var(--text-secondary)]">
					{project.tagline}
				</p>

				<!-- Row 4: Compact Metadata Line with OS/Platform Icons -->
				<div class="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[var(--text-muted)]">
					{#if project.platforms.length > 0}
						<PlatformIcons platforms={project.platforms} size="md" />
						<span>&middot;</span>
					{/if}
					{#if project.license}
						<span class="font-mono">{project.license}</span>
						<span>&middot;</span>
					{/if}
					{#each project.tags.slice(0, 3) as tag}
						<span>#{tag}</span>
					{/each}
					{#if (project.altCount ?? 0) > 0}
						<span>&middot;</span>
						<a
							href="/projects/{project.slug}#alternatives"
							class="font-medium text-[var(--accent)] hover:underline"
						>
							{project.altCount} {project.altCount === 1 ? 'alt' : 'alts'}
						</a>
					{/if}
				</div>

				<!-- Expandable Inline Comments Thread -->
				{#if commentsOpen}
					<div class="mt-2 space-y-1.5 border-t border-[var(--border-subtle)] pt-2">
						{#if loadingComments}
							<p class="text-[11px] text-[var(--text-muted)]">Loading comments...</p>
						{:else if loadedComments && loadedComments.length > 0}
							{#each loadedComments as c}
								<div class="flex items-start gap-2 rounded-[var(--radius-sm)] bg-[var(--bg-base)] px-2.5 py-1.5 text-xs">
									<AvatarBadge name={c.author.name} image={c.author.image} size="xs" />
									<div class="min-w-0 flex-1">
										<span class="font-semibold text-[var(--text-primary)]">
											{c.author.name}
										</span>
										{#if c.author.username}
											<span class="ml-1 text-[11px] text-[var(--text-muted)]">
												@{c.author.username}
											</span>
										{/if}
										<span class="ml-1 text-[10px] text-[var(--text-muted)]">
											&middot; {timeAgo(c.createdAt)}
										</span>
										<p class="mt-0.5 whitespace-pre-wrap text-[11px] text-[var(--text-secondary)]">
											{c.body}
										</p>
									</div>
								</div>
							{/each}
						{:else}
							<p class="text-[11px] text-[var(--text-muted)]">No comments yet.</p>
						{/if}
					</div>
				{/if}

				<!-- Row 5: Single-Line View Comments + Post a Reply -->
				<form
					onsubmit={submitReply}
					class="mt-2 flex items-center gap-2 border-t border-[var(--border-subtle)] pt-2"
				>
					<button
						type="button"
						onclick={toggleComments}
						aria-expanded={commentsOpen}
						class="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-sm)] px-1.5 py-0.5 text-[11px] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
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
						<span class="hidden sm:inline text-[var(--text-muted)]">
							{commentsOpen ? 'Hide' : 'Comments'}
						</span>
					</button>

					<label for="reply-{project.id}" class="sr-only">Leave a comment on {project.name}</label>
					<input
						id="reply-{project.id}"
						type="text"
						bind:value={replyText}
						placeholder={isSignedIn ? 'Post a reply...' : 'Sign in to reply...'}
						class="min-w-0 flex-1 rounded-full bg-[var(--bg-base)]/70 px-3 py-1 text-[11px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:bg-[var(--bg-base)] focus:ring-1 focus:ring-[var(--accent)] focus:outline-none"
					/>

					{#if replyText.trim()}
						<button
							type="submit"
							disabled={submitting}
							class="shrink-0 rounded-full bg-[var(--accent)] px-2.5 py-1 text-[11px] font-medium text-white hover:opacity-90 disabled:opacity-40 cursor-pointer"
						>
							{submitting ? '...' : 'Reply'}
						</button>
					{/if}
				</form>

				{#if authPrompt}
					<p class="mt-1 text-[11px] text-[var(--text-secondary)]" role="status">
						<a href="/auth" class="text-[var(--accent)] underline">Sign in</a> to post a reply.
					</p>
				{/if}
				{#if replyError}
					<p class="mt-1 text-[11px] text-rose-400" role="alert">{replyError}</p>
				{/if}
			</div>
		</div>

		<!-- Centered Vertical Icon-Only 3-Signal Right Rail -->
		<div class="flex shrink-0 items-center border-l border-[var(--border-subtle)] pl-2.5">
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
				compact
			/>
		</div>
	</div>
</article>
