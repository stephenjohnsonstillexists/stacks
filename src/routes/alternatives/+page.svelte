<script lang="ts">
	import { goto } from '$app/navigation';
	import PlatformIcons from '$lib/components/PlatformIcons.svelte';
	import { getHardwareLabel, getPlatformLabel } from '$lib/platforms';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let query = $state('');
	let synced = $state(false);

	$effect(() => {
		if (!synced) {
			synced = true;
			query = data.q;
		}
	});

	let filtered = $derived(
		data.comparisons.filter((c) => {
			if (!query.trim()) return true;
			const q = query.toLowerCase();
			return (
				c.project.name.toLowerCase().includes(q) ||
				c.project.tagline.toLowerCase().includes(q) ||
				c.project.substackName.toLowerCase().includes(q) ||
				c.alternatives.some(
					(a) => a.name.toLowerCase().includes(q) || a.reason.toLowerCase().includes(q)
				)
			);
		})
	);

	function submitSearch(event: SubmitEvent) {
		event.preventDefault();
		const qs = new URLSearchParams();
		if (query.trim()) qs.set('q', query.trim());
		if (data.platform) qs.set('platform', data.platform);
		if (data.hw) qs.set('hw', data.hw);
		const s = qs.toString();
		goto(s ? `/alternatives?${s}` : '/alternatives');
	}
</script>

<div class="space-y-3">
	<section class="border-b border-[var(--border-subtle)] pb-3">
		<div class="flex flex-wrap items-end justify-between gap-3">
			<div>
				<h1 class="text-lg font-bold tracking-tight text-[var(--text-primary)]">
					Alternatives &amp; Swaps
				</h1>
				<p class="mt-0.5 text-xs text-[var(--text-secondary)]">
					Real-world comparisons with concrete differentiators, OS compatibility, and community upvotes.
				</p>
			</div>

			<form onsubmit={submitSearch} class="w-full sm:w-64">
				<label for="alt-search" class="sr-only">Search alternatives to a tool</label>
				<input
					id="alt-search"
					type="search"
					bind:value={query}
					placeholder="Alternatives to... (e.g. Ollama, Caddy)"
					class="w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
				/>
			</form>
		</div>

		{#if data.platform || data.hw}
			<div class="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
				<span>Filtered for:</span>
				{#if data.platform}
					<span class="rounded-full border border-[var(--accent)] bg-[var(--accent-soft)] px-2 py-0.5 text-[var(--text-primary)]">
						{getPlatformLabel(data.platform)}
					</span>
				{/if}
				{#if data.hw}
					<span class="rounded-full border border-[var(--accent)] bg-[var(--accent-soft)] px-2 py-0.5 text-[var(--text-primary)]">
						{getHardwareLabel(data.hw)}
					</span>
				{/if}
				<a href="/alternatives" class="text-[var(--accent)] hover:underline">Clear</a>
			</div>
		{/if}
	</section>

	{#if filtered.length === 0}
		<div class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center text-xs text-[var(--text-secondary)]">
			No alternatives match that filter yet.
		</div>
	{:else}
		<div class="space-y-3">
			{#each filtered as group}
				<article class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
					<div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
						<div class="flex flex-wrap items-center gap-2">
							<span class="text-[11px] text-[var(--text-muted)]">Alternatives to</span>
							<a
								href="/projects/{group.project.slug}#alternatives"
								class="text-sm font-bold text-[var(--text-primary)] hover:text-[var(--accent)]"
							>
								{group.project.name}
							</a>
							<PlatformIcons platforms={group.project.platforms} size="sm" />
						</div>
						<span class="text-[10px] font-mono text-[var(--text-muted)]">
							{group.project.substackName}
						</span>
					</div>

					<div class="mt-2 divide-y divide-[var(--border-subtle)]">
						{#each group.alternatives as alt}
							<div class="flex items-start gap-2.5 py-2 first:pt-0.5 last:pb-0">
								<span class="mt-0.5 shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-base)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
									^{alt.upvotes}
								</span>
								<div class="min-w-0 flex-1">
									<div class="flex flex-wrap items-center gap-1.5">
										<a
											href="/projects/{alt.slug}"
											class="text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
										>
											{alt.name}
										</a>
										<PlatformIcons platforms={alt.platforms} size="sm" />
										{#if alt.license}
											<span class="font-mono text-[10px] text-[var(--text-muted)]">{alt.license}</span>
										{/if}
									</div>
									<p class="mt-0.5 text-[11px] leading-snug text-[var(--text-secondary)]">
										{alt.reason}
									</p>
								</div>
							</div>
						{/each}
					</div>
				</article>
			{/each}
		</div>
	{/if}
</div>
