<script lang="ts">
	import SignalBar from '$lib/components/SignalBar.svelte';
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
		userSignals: Record<string, SignalType[]>;
		isSignedIn: boolean;
	}

	let { initialStacks, userSignals, isSignedIn }: Props = $props();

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

<section
	id="stacks"
	class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
>
	<div class="flex items-center justify-between gap-2">
		<h2 class="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
			Top Ranked Stacks
		</h2>
		{#if loading}
			<span class="text-[10px] text-[var(--text-muted)]">Updating...</span>
		{/if}
	</div>

	<!-- Metric & Timeframe Dropdowns -->
	<div class="mt-3 grid grid-cols-2 gap-2">
		<div>
			<label for="stacks-metric" class="sr-only">Sort stacks by</label>
			<select
				id="stacks-metric"
				value={metric}
				onchange={(e) => refreshRankings(e.currentTarget.value as RankingMetric, windowRange)}
				class="w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
			>
				{#each RANKING_METRICS as m}
					<option value={m.value}>{m.label}</option>
				{/each}
			</select>
		</div>

		<div>
			<label for="stacks-window" class="sr-only">Time interval</label>
			<select
				id="stacks-window"
				value={windowRange}
				onchange={(e) => refreshRankings(metric, e.currentTarget.value as TimeWindow)}
				class="w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
			>
				{#each TIME_WINDOWS as w}
					<option value={w.value}>{w.label}</option>
				{/each}
			</select>
		</div>
	</div>

	<div class="mt-4 space-y-4">
		{#if displayedStacks.length === 0}
			<p class="rounded-[var(--radius-sm)] bg-[var(--bg-base)] p-3 text-xs text-[var(--text-muted)]">
				No stacks active in this time window. Try a wider interval.
			</p>
		{:else}
			{#each displayedStacks as stack, index}
				<div class="flex items-stretch justify-between gap-3 border-b border-[var(--border-subtle)] pb-4 last:border-b-0 last:pb-0">
					<div class="min-w-0 flex-1">
						<div class="flex flex-wrap items-center gap-1.5">
							<span class="font-mono text-xs font-semibold text-[var(--accent)]">
								#{index + 1}
							</span>
							<h3 class="text-sm font-semibold">
								<a
									href="/stacks/{stack.slug}"
									class="text-[var(--text-primary)] hover:text-[var(--accent)]"
								>
									{stack.name}
								</a>
							</h3>
							<span class="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-medium uppercase text-[var(--accent)]">
								{stack.tier}
							</span>
						</div>
						<p class="mt-1 text-xs text-[var(--text-secondary)]">{stack.purpose}</p>
						<div class="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
							<span>{stack.downloadsCount.toLocaleString()} pulls</span>
							<span>&middot;</span>
							<span>{stack.usedInLabsCount} public Stack{stack.usedInLabsCount === 1 ? '' : 's'}</span>
						</div>
					</div>

					<div class="flex shrink-0 items-center border-l border-[var(--border-subtle)] pl-2.5">
						<SignalBar
							targetType="stack"
							targetId={stack.id}
							initialCounts={{
								recommendCount: stack.recommendCount,
								visibilityCount: stack.visibilityCount,
								loveCount: stack.loveCount
							}}
							initialActive={userSignals[`stack:${stack.id}`] ?? []}
							{isSignedIn}
							compact
						/>
					</div>
				</div>
			{/each}
		{/if}
	</div>
</section>
