<script lang="ts">
	import type { UsageStatus } from '$lib/server/my-stack';
	import { toast } from '$lib/toast.svelte';

	interface Props {
		targetType: 'project' | 'stack';
		targetId: string;
		initialStatus?: UsageStatus | null;
		isSignedIn: boolean;
		compact?: boolean;
		iconOnly?: boolean;
	}

	let {
		targetType,
		targetId,
		initialStatus = null,
		isSignedIn,
		compact = false,
		iconOnly = false
	}: Props = $props();

	let statusOverride = $state<UsageStatus | null | undefined>(undefined);
	let pending = $state(false);
	let authPrompt = $state(false);

	let currentStatus = $derived(
		statusOverride === undefined ? initialStatus : statusOverride
	);

	async function saveStatus(usageStatus: UsageStatus) {
		if (!isSignedIn) {
			authPrompt = true;
			return;
		}
		pending = true;
		try {
			const res = await fetch('/api/my-stack', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ targetType, targetId, usageStatus })
			});
			if (res.status === 401) {
				authPrompt = true;
				return;
			}
			if (res.ok) {
				statusOverride = usageStatus;
				toast.show('Added to My Stack', { actionLabel: 'View', actionHref: '/my-stack' });
			}
		} finally {
			pending = false;
		}
	}

	async function removeEntry() {
		if (!isSignedIn) return;
		pending = true;
		try {
			const res = await fetch('/api/my-stack', {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ targetType, targetId })
			});
			if (res.ok) {
				statusOverride = null;
				toast.show('Removed from My Stack');
			}
		} finally {
			pending = false;
		}
	}

	async function toggleIcon() {
		if (currentStatus) {
			await removeEntry();
		} else {
			await saveStatus('running');
		}
	}
</script>

{#if iconOnly}
	<div class="group/add relative inline-flex items-center">
		<button
			type="button"
			disabled={pending}
			onclick={toggleIcon}
			title={currentStatus ? 'In My Stack (click to remove)' : 'Add to My Stack'}
			aria-label={currentStatus ? 'In My Stack' : 'Add to My Stack'}
			aria-pressed={Boolean(currentStatus)}
			class="inline-flex h-6 w-6 items-center justify-center rounded-[var(--radius-sm)] border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 {currentStatus
				? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
				: 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]'}"
		>
			{#if currentStatus}
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2.5"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="h-3.5 w-3.5"
					aria-hidden="true"
				>
					<path d="M20 6 9 17l-5-5" />
				</svg>
			{:else}
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2.5"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="h-3.5 w-3.5"
					aria-hidden="true"
				>
					<path d="M5 12h14" />
					<path d="M12 5v14" />
				</svg>
			{/if}
		</button>

		<span
			role="tooltip"
			class="pointer-events-none absolute top-full right-0 z-30 mt-1.5 whitespace-nowrap rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-base)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)] opacity-0 shadow-lg transition-opacity group-hover/add:opacity-100 group-focus-within/add:opacity-100"
		>
			{authPrompt ? 'Sign in to add' : currentStatus ? 'In My Stack' : 'Add to My Stack'}
		</span>
	</div>
{:else}
	<div class="inline-flex flex-col items-end gap-1">
		{#if currentStatus}
			<div class="inline-flex items-center gap-1.5">
				<span
					class="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)] {compact
						? 'px-2 py-0.5 text-[11px]'
						: 'px-2.5 py-1 text-xs'}"
				>
					In My Stack ({currentStatus})
				</span>
				{#if !compact}
					<button
						type="button"
						disabled={pending}
						onclick={removeEntry}
						class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-2 py-1 text-xs text-[var(--text-muted)] hover:border-rose-500/50 hover:text-rose-300 cursor-pointer"
					>
						Remove
					</button>
				{/if}
			</div>
		{:else}
			<button
				type="button"
				disabled={pending}
				onclick={() => saveStatus('running')}
				class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] cursor-pointer disabled:opacity-60 {compact
					? 'px-2 py-0.5 text-[11px]'
					: 'px-3 py-1.5 text-xs font-medium'}"
			>
				{pending ? 'Saving...' : '+ Add to My Stack'}
			</button>
		{/if}

		{#if authPrompt}
			<span class="text-[11px] text-[var(--text-secondary)]" role="status">
				<a href="/auth" class="text-[var(--accent)] underline">Sign in</a> to save to My Stack.
			</span>
		{/if}
	</div>
{/if}
