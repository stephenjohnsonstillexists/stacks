<script lang="ts">
	import AvatarBadge from '$lib/components/AvatarBadge.svelte';
	import type { CommentView } from '$lib/server/comments';

	interface Props {
		targetType: 'project' | 'stack';
		targetId: string;
		initialComments: CommentView[];
		isSignedIn: boolean;
		currentUserName?: string | null;
	}

	let {
		targetType,
		targetId,
		initialComments,
		isSignedIn,
		currentUserName = null
	}: Props = $props();

	let addedComments = $state<CommentView[]>([]);
	let bodyText = $state('');
	let submitting = $state(false);
	let errorMessage = $state('');

	let allComments = $derived([...addedComments, ...initialComments]);

	async function submitComment(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = '';
		const trimmed = bodyText.trim();
		if (!trimmed) return;

		submitting = true;
		try {
			const res = await fetch('/api/comments', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ targetType, targetId, text: trimmed })
			});
			const payload = await res.json();
			if (!res.ok) {
				errorMessage = payload.error ?? 'Could not post reply.';
				return;
			}
			addedComments = [payload.comment, ...addedComments];
			bodyText = '';
		} catch {
			errorMessage = 'Network error while posting reply.';
		} finally {
			submitting = false;
		}
	}

	function timeAgo(d: Date | string): string {
		const date = typeof d === 'string' ? new Date(d) : d;
		const diffMins = Math.max(1, Math.floor((Date.now() - date.getTime()) / 60000));
		if (diffMins < 60) return `${diffMins}m`;
		const diffHours = Math.floor(diffMins / 60);
		if (diffHours < 24) return `${diffHours}h`;
		const diffDays = Math.floor(diffHours / 24);
		if (diffDays < 30) return `${diffDays}d`;
		return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
	}
</script>

<!-- Seamless X-style Inline Reply Composer -->
<div class="border-b border-[var(--border-subtle)] py-2.5">
	{#if isSignedIn}
		<form onsubmit={submitComment} class="flex items-center gap-2.5">
			<AvatarBadge name={currentUserName ?? 'Builder'} size="sm" />
			<div class="min-w-0 flex-1">
				<label for="comment-body" class="sr-only">Post your reply</label>
				<input
					id="comment-body"
					type="text"
					bind:value={bodyText}
					placeholder="Post your reply"
					class="w-full bg-transparent py-1 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
				/>
				{#if errorMessage}
					<p class="mt-1 text-xs text-rose-400" role="alert">{errorMessage}</p>
				{/if}
			</div>
			<button
				type="submit"
				disabled={submitting || !bodyText.trim()}
				class="shrink-0 rounded-full bg-[var(--accent)] px-3.5 py-1 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-40 cursor-pointer"
			>
				{submitting ? '...' : 'Reply'}
			</button>
		</form>
	{:else}
		<div class="flex items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
			<span>Post your reply to join the discussion.</span>
			<a
				href="/auth"
				class="rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
			>
				Sign In
			</a>
		</div>
	{/if}
</div>

<!-- Seamless Hairline-Divided Replies Thread (No Separate Bubbles) -->
<div class="divide-y divide-[var(--border-subtle)]">
	{#if allComments.length === 0}
		<p class="py-6 text-center text-xs text-[var(--text-muted)]">
			No replies yet. Be the first to share real-world notes.
		</p>
	{:else}
		{#each allComments as comment}
			<div class="flex items-start gap-2.5 py-2.5">
				{#if comment.author.username}
					<a href="/u/{comment.author.username}" aria-label={comment.author.name}>
						<AvatarBadge name={comment.author.name} image={comment.author.image} size="sm" />
					</a>
				{:else}
					<AvatarBadge name={comment.author.name} image={comment.author.image} size="sm" />
				{/if}

				<div class="min-w-0 flex-1">
					<div class="flex flex-wrap items-center gap-1.5 text-xs">
						{#if comment.author.username}
							<a
								href="/u/{comment.author.username}"
								class="font-semibold text-[var(--text-primary)] hover:underline"
							>
								{comment.author.name}
							</a>
							<span class="font-mono text-[11px] text-[var(--text-muted)]">
								@{comment.author.username}
							</span>
						{:else}
							<span class="font-semibold text-[var(--text-primary)]">{comment.author.name}</span>
						{/if}
						<span class="text-[var(--text-muted)]">&middot; {timeAgo(comment.createdAt)}</span>
					</div>
					<p class="mt-0.5 whitespace-pre-wrap text-xs leading-relaxed text-[var(--text-primary)]">
						{comment.body}
					</p>
				</div>
			</div>
		{/each}
	{/if}
</div>
