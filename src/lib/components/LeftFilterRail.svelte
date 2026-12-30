<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import PlatformIcons from '$lib/components/PlatformIcons.svelte';
	import { HARDWARE_PROFILES, OS_PLATFORMS } from '$lib/platforms';

	interface SubstackItem {
		id: string;
		slug: string;
		name: string;
	}

	interface Props {
		substacks: SubstackItem[];
	}

	let { substacks }: Props = $props();
	let mobileCatsOpen = $state(false);

	let activePlatform = $derived(page.url.searchParams.get('platform')?.toLowerCase() ?? '');
	let activeHardware = $derived(page.url.searchParams.get('hw')?.toLowerCase() ?? '');
	let activeSubstack = $derived(page.url.searchParams.get('substack') ?? '');

	function buildFilterUrl(overrides: {
		platform?: string;
		hw?: string;
		substack?: string;
	}): string {
		const qs = new URLSearchParams();
		const feed = page.url.searchParams.get('feed');
		const sort = page.url.searchParams.get('sort');
		const nextPlatform = overrides.platform !== undefined ? overrides.platform : activePlatform;
		const nextHw = overrides.hw !== undefined ? overrides.hw : activeHardware;
		const nextSub = overrides.substack !== undefined ? overrides.substack : activeSubstack;

		if (feed && feed !== 'hybrid') qs.set('feed', feed);
		if (sort && sort !== 'rising') qs.set('sort', sort);
		if (nextPlatform) qs.set('platform', nextPlatform);
		if (nextHw) qs.set('hw', nextHw);
		if (nextSub) qs.set('substack', nextSub);

		const str = qs.toString();
		return str ? `/?${str}` : '/';
	}

	function togglePlatform(id: string) {
		const next = activePlatform === id ? '' : id;
		goto(buildFilterUrl({ platform: next }));
	}

	function selectHardware(id: string) {
		goto(buildFilterUrl({ hw: id }));
	}

	let hasAnyFilter = $derived(Boolean(activePlatform || activeHardware || activeSubstack));
</script>

<!-- Mobile Compact OS + Hardware + Categories Bar (< lg) -->
<div class="border-b border-[var(--border-strong)] bg-[var(--bg-rail)] px-4 py-2.5 lg:hidden">
	<div class="flex items-center justify-between gap-2">
		<div class="flex items-center gap-2 overflow-x-auto py-0.5">
			{#each OS_PLATFORMS as os}
				<button
					type="button"
					onclick={() => togglePlatform(os.id)}
					title={os.label}
					aria-pressed={activePlatform === os.id}
					class="inline-flex shrink-0 items-center justify-center rounded-[var(--radius-sm)] p-1 transition-all cursor-pointer {activePlatform === os.id
						? 'bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]'
						: 'opacity-80 hover:bg-[var(--bg-surface)] hover:opacity-100'}"
				>
					<PlatformIcons platforms={[os.id]} size="md" />
				</button>
			{/each}
		</div>

		<button
			type="button"
			onclick={() => (mobileCatsOpen = !mobileCatsOpen)}
			class="shrink-0 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
		>
			{mobileCatsOpen ? 'Hide' : 'Filters'}
		</button>
	</div>

	{#if mobileCatsOpen}
		<div class="mt-2.5 space-y-2.5 border-t border-[var(--border-subtle)] pt-2.5">
			<div>
				<label for="mobile-hw-select" class="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
					My Hardware
				</label>
				<select
					id="mobile-hw-select"
					value={activeHardware}
					onchange={(e) => selectHardware(e.currentTarget.value)}
					class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
				>
					<option value="">All Hardware</option>
					{#each HARDWARE_PROFILES as hw}
						<option value={hw.id}>{hw.label}</option>
					{/each}
				</select>
			</div>

			<div>
				<p class="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
					Categories
				</p>
				<div class="mt-1.5 flex flex-wrap gap-1.5">
					<a
						href={buildFilterUrl({ substack: '' })}
						onclick={() => (mobileCatsOpen = false)}
						class="rounded-[var(--radius-sm)] px-2 py-0.5 text-[11px] {!activeSubstack
							? 'bg-[var(--accent-soft)] font-semibold text-[var(--text-primary)] ring-1 ring-[var(--accent)]'
							: 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'}"
					>
						All
					</a>
					{#each substacks as sub}
						<a
							href={buildFilterUrl({ substack: sub.slug })}
							onclick={() => (mobileCatsOpen = false)}
							class="rounded-[var(--radius-sm)] px-2 py-0.5 text-[11px] {activeSubstack === sub.slug
								? 'bg-[var(--accent-soft)] font-semibold text-[var(--text-primary)] ring-1 ring-[var(--accent)]'
								: 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'}"
						>
							{sub.name}
						</a>
					{/each}
				</div>
			</div>
		</div>
	{/if}
</div>

<!-- Desktop Permanent Flush Left Rail (>= lg) -->
<aside
	aria-label="Platforms, Hardware, and Categories"
	class="hidden border-r border-[var(--border-strong)] bg-[var(--bg-rail)] lg:block"
>
	<div class="sticky top-13 flex max-h-[calc(100vh-3.25rem)] flex-col gap-4 overflow-y-auto p-3.5">
		<!-- 1. Prominent OS & Platform Icons -->
		<section>
			<div class="flex items-center justify-between gap-2">
				<h2 class="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
					Platforms
				</h2>
				{#if hasAnyFilter}
					<a
						href="/"
						class="text-[10px] text-[var(--accent)] hover:underline"
					>
						Reset
					</a>
				{/if}
			</div>

			<div class="mt-2 grid grid-cols-4 gap-1.5">
				{#each OS_PLATFORMS as os}
					<button
						type="button"
						onclick={() => togglePlatform(os.id)}
						title={os.label}
						aria-label="Filter by {os.label}"
						aria-pressed={activePlatform === os.id}
						class="group flex flex-col items-center justify-center rounded-[var(--radius-sm)] py-1.5 transition-all cursor-pointer {activePlatform === os.id
							? 'bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]'
							: 'hover:bg-[var(--bg-surface)]'}"
					>
						<PlatformIcons platforms={[os.id]} size="lg" />
					</button>
				{/each}
			</div>
		</section>

		<!-- 2. Hardware Selector -->
		<section class="border-t border-[var(--border-subtle)] pt-3">
			<label
				for="desktop-hw-select"
				class="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
			>
				My Hardware
			</label>
			<select
				id="desktop-hw-select"
				value={activeHardware}
				onchange={(e) => selectHardware(e.currentTarget.value)}
				class="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1.5 text-[11px] font-medium text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none cursor-pointer"
			>
				<option value="">All Devices &amp; GPUs</option>
				{#each HARDWARE_PROFILES as hw}
					<option value={hw.id}>{hw.label}</option>
				{/each}
			</select>
		</section>

		<!-- 3. Categories List -->
		<section class="min-h-0 flex-1 border-t border-[var(--border-subtle)] pt-3">
			<h2 class="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				Categories
			</h2>
			<nav aria-label="Software categories" class="mt-1.5 space-y-0.5">
				<a
					href={buildFilterUrl({ substack: '' })}
					class="flex items-center justify-between rounded-[var(--radius-sm)] px-2 py-1 text-xs transition-colors {!activeSubstack
						? 'bg-[var(--accent-soft)] font-semibold text-[var(--text-primary)]'
						: 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'}"
				>
					<span>All Categories</span>
				</a>
				{#each substacks as sub}
					<a
						href={buildFilterUrl({ substack: sub.slug })}
						class="flex items-center justify-between rounded-[var(--radius-sm)] px-2 py-1 text-xs transition-colors {activeSubstack === sub.slug
							? 'bg-[var(--accent-soft)] font-semibold text-[var(--text-primary)]'
							: 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'}"
					>
						<span class="truncate">{sub.name}</span>
					</a>
				{/each}
			</nav>
		</section>
	</div>
</aside>
