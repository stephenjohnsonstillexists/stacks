<script lang="ts">
	import type { UsageStatus } from '$lib/server/my-stack';

	interface Props {
		targetType: 'project' | 'stack';
		targetId: string;
		initialStatus?: UsageStatus | null;
		isSignedIn: boolean;
		compact?: boolean;
	}

	let {
		targetType,
		targetId,
		initialStatus = null,
		isSignedIn,
		compact = false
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
			}
		} finally {
			pending = false;
		}
	}
</script>

<div class="inline-flex flex-col items-end gap-1">
	{#if currentStatus}
		<div class="inline-flex items-center gap-1.5">
			<span
				class="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--accent-soft)] text-indigo-200 {compact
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
