<script lang="ts">
	import CountUp from '$lib/components/CountUp.svelte';
	import type { SignalCounts, SignalType } from '$lib/server/signals';

	interface Props {
		targetType: 'project' | 'stack';
		targetId: string;
		initialCounts: SignalCounts;
		initialActive?: SignalType[];
		isSignedIn: boolean;
		compact?: boolean;
		orientation?: 'vertical' | 'horizontal';
	}

	let {
		targetType,
		targetId,
		initialCounts,
		initialActive = [],
		isSignedIn,
		compact = false,
		orientation = 'vertical'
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
		tooltip: string;
		countKey: keyof SignalCounts;
		iconColorVar: string;
		activeClass: string;
		hoverClass: string;
	}[] = [
		{
			type: 'recommend',
			tooltip: 'Recommend',
			countKey: 'recommendCount',
			iconColorVar: 'var(--signal-recommend)',
			activeClass:
				'border-[var(--signal-recommend)] bg-emerald-500/15 text-[var(--text-primary)]',
			hoverClass: 'hover:border-[var(--signal-recommend)] hover:text-[var(--text-primary)]'
		},
		{
			type: 'visibility',
			tooltip: 'Highlight',
			countKey: 'visibilityCount',
			iconColorVar: 'var(--signal-visibility)',
			activeClass:
				'border-[var(--signal-visibility)] bg-amber-500/15 text-[var(--text-primary)]',
			hoverClass: 'hover:border-[var(--signal-visibility)] hover:text-[var(--text-primary)]'
		},
		{
			type: 'love',
			tooltip: 'Love',
			countKey: 'loveCount',
			iconColorVar: 'var(--signal-love)',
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

<div class="flex flex-col items-end gap-1.5">
	<div
		class="flex {orientation === 'vertical'
			? 'flex-col items-stretch gap-1.5'
			: 'flex-row items-center gap-1.5'}"
	>
		{#each items as item}
			<div class="group/sig relative">
				<button
					type="button"
					title={item.tooltip}
					aria-label={`${item.tooltip} (${counts[item.countKey]})`}
					aria-pressed={activeSet.has(item.type)}
					disabled={pending === item.type}
					onclick={() => handleToggle(item.type)}
					class="stacks-spring flex w-full items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border transition-colors cursor-pointer disabled:opacity-60 {compact
						? 'min-w-[46px] px-1.5 py-1 text-[11px]'
						: 'min-w-[54px] px-2 py-1.5 text-xs'} {activeSet.has(item.type)
						? item.activeClass
						: `border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] ${item.hoverClass}`}"
				>
					{#if item.type === 'recommend'}
						<!-- Thumbs Up icon -->
						<svg
							viewBox="0 0 24 24"
							fill={activeSet.has(item.type) ? 'currentColor' : 'none'}
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
							class={compact ? 'h-3.5 w-3.5 shrink-0' : 'h-4 w-4 shrink-0'}
							style="color: {item.iconColorVar};"
							aria-hidden="true"
						>
							<path d="M7 10v12" />
							<path
								d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"
							/>
						</svg>
					{:else if item.type === 'visibility'}
						<!-- Boost / Rocket-Up Arrow icon -->
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2.2"
							stroke-linecap="round"
							stroke-linejoin="round"
							class={compact ? 'h-3.5 w-3.5 shrink-0' : 'h-4 w-4 shrink-0'}
							style="color: {item.iconColorVar};"
							aria-hidden="true"
						>
							<path d="m17 11-5-5-5 5" />
							<path d="m17 18-5-5-5 5" />
						</svg>
					{:else}
						<!-- Heart icon -->
						<svg
							viewBox="0 0 24 24"
							fill={activeSet.has(item.type) ? 'currentColor' : 'none'}
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
							class={compact ? 'h-3.5 w-3.5 shrink-0' : 'h-4 w-4 shrink-0'}
							style="color: {item.iconColorVar};"
							aria-hidden="true"
						>
							<path
								d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
							/>
						</svg>
					{/if}
					<span class="font-mono text-[var(--text-primary)]">
						<CountUp value={counts[item.countKey]} />
					</span>
				</button>

				<!-- Hover / focus tooltip -->
				<span
					role="tooltip"
					class="pointer-events-none absolute top-1/2 right-full z-30 mr-2 -translate-y-1/2 whitespace-nowrap rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-base)] px-2 py-1 text-[11px] font-medium text-[var(--text-primary)] opacity-0 shadow-lg transition-opacity group-hover/sig:opacity-100 group-focus-within/sig:opacity-100"
				>
					{item.tooltip}
				</span>
			</div>
		{/each}
	</div>

	{#if authPrompt}
		<p class="max-w-[110px] text-right text-[10px] leading-tight text-[var(--text-secondary)]" role="status" aria-live="polite">
			<a href="/auth" class="text-[var(--accent)] underline">Sign in</a> to vote
		</p>
	{/if}

	{#if errorMessage}
		<p class="max-w-[110px] text-right text-[10px] text-rose-400" role="alert">{errorMessage}</p>
	{/if}
</div>
