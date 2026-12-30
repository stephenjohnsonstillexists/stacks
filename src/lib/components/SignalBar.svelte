<script lang="ts">
	import type { SignalCounts, SignalType } from '$lib/server/signals';

	interface Props {
		targetType: 'project' | 'stack';
		targetId: string;
		initialCounts: SignalCounts;
		initialActive?: SignalType[];
		isSignedIn: boolean;
		compact?: boolean;
	}

	let {
		targetType,
		targetId,
		initialCounts,
		initialActive = [],
		isSignedIn,
		compact = false
	}: Props = $props();

	let countsOverride = $state<SignalCounts | null>(null);
	let activeOverride = $state<Set<SignalType> | null>(null);
	let pending = $state<SignalType | null>(null);
	let authPrompt = $state(false);
	let errorMessage = $state('');

	let counts = $derived(countsOverride ?? initialCounts);
	let activeSet = $derived(activeOverride ?? new Set(initialActive));

	const items: {
		type: SignalType;
		label: string;
		tooltip: string;
		countKey: keyof SignalCounts;
		dotClass: string;
		activeClass: string;
		hoverClass: string;
	}[] = [
		{
			type: 'recommend',
			label: 'Recommend',
			tooltip: 'I Recommend This',
			countKey: 'recommendCount',
			dotClass: 'bg-[var(--signal-recommend)]',
			activeClass:
				'border-[var(--signal-recommend)] bg-emerald-500/15 text-[var(--text-primary)]',
			hoverClass: 'hover:border-[var(--signal-recommend)] hover:text-[var(--text-primary)]'
		},
		{
			type: 'visibility',
			label: 'Boost',
			tooltip: 'Increase Visibility',
			countKey: 'visibilityCount',
			dotClass: 'bg-[var(--signal-visibility)]',
			activeClass:
				'border-[var(--signal-visibility)] bg-amber-500/15 text-[var(--text-primary)]',
			hoverClass: 'hover:border-[var(--signal-visibility)] hover:text-[var(--text-primary)]'
		},
		{
			type: 'love',
			label: 'Love',
			tooltip: 'I Love This',
			countKey: 'loveCount',
			dotClass: 'bg-[var(--signal-love)]',
			activeClass: 'border-[var(--signal-love)] bg-rose-500/15 text-[var(--text-primary)]',
			hoverClass: 'hover:border-[var(--signal-love)] hover:text-[var(--text-primary)]'
		}
	];

	async function handleToggle(signalType: SignalType) {
		errorMessage = '';
		if (!isSignedIn) {
			authPrompt = true;
			return;
		}
		if (pending) return;

		pending = signalType;
		try {
			const res = await fetch('/api/signals', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ targetType, targetId, signalType })
			});

			if (res.status === 401) {
				authPrompt = true;
				return;
			}

			const payload = await res.json();
			if (!res.ok) {
				errorMessage = payload.error ?? 'Could not update signal.';
				return;
			}

			countsOverride = payload.counts;
			const next = new Set(activeSet);
			if (payload.active) {
				next.add(signalType);
			} else {
				next.delete(signalType);
			}
			activeOverride = next;
		} catch {
			errorMessage = 'Network error while updating signal.';
		} finally {
			pending = null;
		}
	}
</script>

<div class="flex flex-col gap-2">
	<div class="flex flex-wrap items-center gap-1.5 text-xs">
		{#each items as item}
			<button
				type="button"
				title={item.tooltip}
				aria-label={`${item.tooltip} (${counts[item.countKey]})`}
				aria-pressed={activeSet.has(item.type)}
				disabled={pending === item.type}
				onclick={() => handleToggle(item.type)}
				class="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border transition-colors cursor-pointer disabled:opacity-60 {compact
					? 'px-2 py-0.5 text-[11px]'
					: 'px-2.5 py-1'} {activeSet.has(item.type)
					? item.activeClass
					: `border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] ${item.hoverClass}`}"
			>
				<span class="h-1.5 w-1.5 rounded-full {item.dotClass}"></span>
				<span>{item.label}</span>
				<span class="font-mono text-[var(--text-primary)]">{counts[item.countKey]}</span>
			</button>
		{/each}
	</div>

	{#if authPrompt}
		<p class="text-[11px] text-[var(--text-secondary)]" role="status" aria-live="polite">
			<a href="/auth" class="text-[var(--accent)] underline hover:text-indigo-300">Sign in</a>
			to cast Recommend, Boost, or Love signals.
		</p>
	{/if}

	{#if errorMessage}
		<p class="text-[11px] text-rose-400" role="alert">{errorMessage}</p>
	{/if}
</div>
