<script lang="ts">
	import AvatarBadge from '$lib/components/AvatarBadge.svelte';
	import type { CommentView } from '$lib/server/comments';

	interface Props {
		targetType: 'project' | 'stack';
		targetId: string;
		initialComments: CommentView[];
		isSignedIn: boolean;
	}

	let { targetType, targetId, initialComments, isSignedIn }: Props = $props();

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
				errorMessage = payload.error ?? 'Could not post comment.';
				return;
			}
			addedComments = [payload.comment, ...addedComments];
			bodyText = '';
		} catch {
			errorMessage = 'Network error while posting comment.';
		} finally {
			submitting = false;
		}
	}

	function formatDate(d: Date | string) {
		const date = typeof d === 'string' ? new Date(d) : d;
		return date.toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		});
	}
</script>

<section class="space-y-4">
	<div class="flex items-center justify-between">
		<h2 class="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
			Discussion ({allComments.length})
		</h2>
		<span class="text-[11px] text-[var(--text-muted)]">
			Free speech first. Spam, scams, malware, and doxxing only.
		</span>
	</div>

	{#if isSignedIn}
		<form onsubmit={submitComment} class="space-y-2">
			<label for="comment-body" class="sr-only">Write a comment</label>
			<textarea
				id="comment-body"
				rows={3}
				bind:value={bodyText}
				placeholder="Share real-world notes, hardware gotchas, or opinions..."
				class="w-full rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
			></textarea>
			{#if errorMessage}
				<p class="text-xs text-rose-400" role="alert">{errorMessage}</p>
			{/if}
			<div class="flex justify-end">
				<button
					type="submit"
					disabled={submitting || !bodyText.trim()}
					class="rounded-[var(--radius-sm)] bg-[var(--accent)] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
				>
					{submitting ? 'Posting...' : 'Post Comment'}
				</button>
			</div>
		</form>
	{:else}
		<div class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4 text-xs text-[var(--text-secondary)]">
			<a href="/auth" class="text-[var(--accent)] underline hover:text-indigo-300">Sign in</a>
			to join the discussion or drop install notes.
		</div>
	{/if}

	<div class="space-y-3">
		{#if allComments.length === 0}
			<p class="text-xs text-[var(--text-muted)]">No comments yet. Be the first to share real-world notes.</p>
		{:else}
			{#each allComments as comment}
				<div class="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
					<AvatarBadge name={comment.author.name} size="sm" />
					<div class="min-w-0 flex-1">
						<div class="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
							<div class="flex items-center gap-1.5">
								{#if comment.author.username}
									<a
										href="/u/{comment.author.username}"
										class="font-medium text-[var(--text-primary)] hover:text-[var(--accent)]"
									>
										{comment.author.name}
									</a>
									<span class="font-mono text-[11px] text-[var(--text-muted)]">
										@{comment.author.username}
									</span>
								{:else}
									<span class="font-medium text-[var(--text-primary)]">{comment.author.name}</span>
								{/if}
							</div>
							<time>{formatDate(comment.createdAt)}</time>
						</div>
						<p class="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
							{comment.body}
						</p>
					</div>
				</div>
			{/each}
		{/if}
	</div>
</section>
