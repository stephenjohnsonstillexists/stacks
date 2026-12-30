<script lang="ts">
	import { toast } from '$lib/toast.svelte';
</script>

{#if toast.items.length > 0}
	<div
		aria-live="polite"
		class="pointer-events-none fixed bottom-4 left-1/2 z-50 flex w-full max-w-sm -translate-x-1/2 flex-col items-center gap-2 px-4"
	>
		{#each toast.items as item (item.id)}
			<div
				class="pointer-events-auto flex w-full items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs text-[var(--text-primary)] shadow-2xl"
			>
				<span class="truncate">{item.message}</span>
				<div class="flex shrink-0 items-center gap-2">
					{#if item.actionLabel && item.actionHref}
						<a
							href={item.actionHref}
							onclick={() => toast.dismiss(item.id)}
							class="font-semibold text-[var(--accent)] hover:underline"
						>
							{item.actionLabel}
						</a>
					{/if}
					<button
						type="button"
						onclick={() => toast.dismiss(item.id)}
						aria-label="Dismiss notification"
						class="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
					>
						&times;
					</button>
				</div>
			</div>
		{/each}
	</div>
{/if}
