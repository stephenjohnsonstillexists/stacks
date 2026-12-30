<script lang="ts">
	import type { SignalType } from '$lib/server/signals';
	import {
		RANKING_METRICS,
		TIME_WINDOWS,
		type RankingMetric,
		type TimeWindow
	} from '$lib/rankings';

	interface RankedStack {
		id: string;
		slug: string;
		name: string;
		purpose: string;
		tier: 'community' | 'official';
		recommendCount: number;
		visibilityCount: number;
		loveCount: number;
		usedInLabsCount: number;
		downloadsCount: number;
	}

	interface Props {
		initialStacks: RankedStack[];
		userSignals?: Record<string, SignalType[]>;
		isSignedIn?: boolean;
	}

	let { initialStacks }: Props = $props();

	let metric = $state<RankingMetric>('trending');
	let windowRange = $state<TimeWindow>('all');
	let stacksOverride = $state<RankedStack[] | null>(null);
	let loading = $state(false);

	let displayedStacks = $derived(stacksOverride ?? initialStacks);

	async function refreshRankings(nextMetric: RankingMetric, nextWindow: TimeWindow) {
		metric = nextMetric;
		windowRange = nextWindow;
		loading = true;
		try {
			const res = await fetch(
				`/api/stacks/rankings?metric=${encodeURIComponent(nextMetric)}&window=${encodeURIComponent(nextWindow)}`
			);
			if (res.ok) {
				const data = await res.json();
				stacksOverride = data.stacks;
			}
		} finally {
			loading = false;
		}
	}
</script>

<section id="stacks" class="pb-4 border-b border-[var(--border-subtle)]">
	<div class="flex items-center justify-between gap-2">
		<h2 class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)]">
			Ranked Stacks
		</h2>
		{#if loading}
			<span class="text-[10px] text-[var(--text-muted)]">...</span>
		{/if}
	</div>

	<!-- Compact Metric & Timeframe Dropdowns -->
	<div class="mt-2 grid grid-cols-2 gap-1.5">
		<label for="stacks-metric" class="sr-only">Sort stacks by</label>
		<select
			id="stacks-metric"
			value={metric}
			onchange={(e) => refreshRankings(e.currentTarget.value as RankingMetric, windowRange)}
			class="w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-1 text-[11px] text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none cursor-pointer"
		>
			{#each RANKING_METRICS as m}
				<option value={m.value}>{m.label}</option>
			{/each}
		</select>

		<label for="stacks-window" class="sr-only">Time interval</label>
		<select
			id="stacks-window"
			value={windowRange}
			onchange={(e) => refreshRankings(metric, e.currentTarget.value as TimeWindow)}
			class="w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-1 text-[11px] text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none cursor-pointer"
		>
			{#each TIME_WINDOWS as w}
				<option value={w.value}>{w.label}</option>
			{/each}
		</select>
	</div>

	<ol class="mt-2 max-h-[calc(100vh-17rem)] divide-y divide-[var(--border-subtle)]/70 overflow-y-auto pr-1">
		{#if displayedStacks.length === 0}
			<li class="py-2 text-[11px] text-[var(--text-muted)]">
				No stacks in this window.
			</li>
		{:else}
			{#each displayedStacks as stack, index}
				<li class="py-1.5 first:pt-1 last:pb-0">
					<a
						href="/stacks/{stack.slug}"
						class="group/rank flex items-baseline justify-between gap-2"
					>
						<span class="flex min-w-0 items-baseline gap-1.5">
							<span class="w-4 shrink-0 font-mono text-[10px] font-semibold text-[var(--accent)]">
								{index + 1}
							</span>
							<span class="truncate text-xs font-medium text-[var(--text-primary)] group-hover/rank:text-[var(--accent)] transition-colors">
								{stack.name}
							</span>
						</span>
						<span class="shrink-0 font-mono text-[10px] text-[var(--text-muted)]">
							{stack.downloadsCount.toLocaleString()}
						</span>
					</a>

					<div class="mt-0.5 flex items-center justify-between pl-5.5 text-[10px] text-[var(--text-muted)]">
						<span class="truncate">
							{stack.tier === 'official' ? 'Official' : 'Community'} &middot; {stack.usedInLabsCount} labs
						</span>
						<span class="shrink-0 inline-flex items-center gap-2 font-mono">
							<span title="Recommend" style="color: var(--signal-recommend);">{stack.recommendCount}</span>
							<span title="Highlight" style="color: var(--signal-visibility);">{stack.visibilityCount}</span>
							<span title="Love" style="color: var(--signal-love);">{stack.loveCount}</span>
						</span>
					</div>
				</li>
			{/each}
		{/if}
	</ol>
</section>
