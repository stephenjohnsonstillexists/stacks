<script lang="ts">
	import { goto } from '$app/navigation';
	import FeedPostCard from '$lib/components/FeedPostCard.svelte';
	import PlatformIcons from '$lib/components/PlatformIcons.svelte';
	import { getHardwareLabel, getPlatformLabel } from '$lib/platforms';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let searchQuery = $state('');
	let searchInput: HTMLInputElement | undefined = $state();
	let visibleCount = $state(20);
	let loadMoreSentinel: HTMLDivElement | undefined = $state();

	const BATCH_SIZE = 20;

	let activeSubstackName = $derived(
		data.substackSlug
			? (data.substacks.find((s) => s.slug === data.substackSlug)?.name ?? data.substackSlug)
			: null
	);

	let activePlatformLabel = $derived(data.platform ? getPlatformLabel(data.platform) : null);
	let activeHardwareLabel = $derived(data.hw ? getHardwareLabel(data.hw) : null);

	let filteredProjects = $derived(
		data.projects.filter((p) => {
			if (!searchQuery.trim()) return true;
			const q = searchQuery.toLowerCase();
			return (
				p.name.toLowerCase().includes(q) ||
				p.tagline.toLowerCase().includes(q) ||
				p.tags.some((t) => t.toLowerCase().includes(q)) ||
				(p.submitterUsername?.toLowerCase().includes(q) ?? false)
			);
		})
	);

	let visibleProjects = $derived(filteredProjects.slice(0, visibleCount));
	let hasMore = $derived(visibleCount < filteredProjects.length);

	// Reset scroll batch whenever active feed/filters/search change
	$effect(() => {
		const _key = `${data.feed}|${data.sort}|${data.substackSlug}|${data.platform}|${data.hw}|${searchQuery}`;
		void _key;
		visibleCount = BATCH_SIZE;
	});

	// Auto-load next batch seamlessly as the user approaches the bottom
	$effect(() => {
		const el = loadMoreSentinel;
		if (!el || !hasMore) return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((e) => e.isIntersecting)) {
					visibleCount = Math.min(filteredProjects.length, visibleCount + BATCH_SIZE);
				}
			},
			{ rootMargin: '420px' }
		);
		observer.observe(el);
		return () => observer.disconnect();
	});

	function buildUrl(params: {
		feed?: string;
		sort?: string;
		substack?: string;
		platform?: string;
		hw?: string;
	}) {
		const f = params.feed ?? data.feed;
		const s = params.sort ?? data.sort;
		const sub = params.substack !== undefined ? params.substack : data.substackSlug;
		const plat = params.platform !== undefined ? params.platform : data.platform;
		const hw = params.hw !== undefined ? params.hw : data.hw;
		const qs = new URLSearchParams();
		if (f && f !== 'hybrid') qs.set('feed', f);
		if (s && s !== 'rising') qs.set('sort', s);
		if (sub) qs.set('substack', sub);
		if (plat) qs.set('platform', plat);
		if (hw) qs.set('hw', hw);
		const str = qs.toString();
		return str ? `/?${str}` : '/';
	}

	function handleWindowKeydown(event: KeyboardEvent) {
		const target = event.target as HTMLElement | null;
		const isTyping =
			target &&
			(target.tagName === 'INPUT' ||
				target.tagName === 'TEXTAREA' ||
				target.isContentEditable);
		if (!isTyping && event.key === '/') {
			event.preventDefault();
			searchInput?.focus();
		}
	}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<div class="space-y-2.5">
	{#if activeSubstackName || activePlatformLabel || activeHardwareLabel}
		<div class="flex flex-wrap items-center gap-1.5 text-xs">
			{#if activePlatformLabel}
				<span class="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-medium text-[var(--text-primary)]">
					<PlatformIcons platforms={[data.platform]} size="sm" />
					<span>{activePlatformLabel}</span>
					<a href={buildUrl({ platform: '' })} aria-label="Clear platform filter" class="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
						&times;
					</a>
				</span>
			{/if}

			{#if activeHardwareLabel}
				<span class="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-medium text-[var(--text-primary)]">
					<span>{activeHardwareLabel}</span>
					<a href={buildUrl({ hw: '' })} aria-label="Clear hardware filter" class="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
						&times;
					</a>
				</span>
			{/if}

			{#if activeSubstackName}
				<span class="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-medium text-[var(--text-primary)]">
					<span>{activeSubstackName}</span>
					<a href={buildUrl({ substack: '' })} aria-label="Clear category filter" class="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
						&times;
					</a>
				</span>
			{/if}
		</div>
	{/if}

	{#if (data.platform || data.hw) && data.matchingStacks.length > 0}
		<section class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5">
			<div class="flex items-center justify-between gap-2">
				<h2 class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
					Stacks for {[activePlatformLabel, activeHardwareLabel].filter(Boolean).join(' + ')}
				</h2>
				<span class="text-[10px] font-mono text-[var(--text-muted)]">
					{data.matchingStacks.length} matching
				</span>
			</div>
			<div class="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
				{#each data.matchingStacks as stack}
					<a
						href="/stacks/{stack.slug}"
						class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1.5 transition-colors hover:border-[var(--accent)]"
					>
						<div class="flex items-center justify-between gap-1.5">
							<span class="truncate text-xs font-semibold text-[var(--text-primary)]">{stack.name}</span>
							<span class="shrink-0 text-[10px] font-mono text-[var(--text-muted)]">{stack.usedInLabsCount} labs</span>
						</div>
						<p class="mt-0.5 line-clamp-1 text-[11px] text-[var(--text-muted)]">{stack.purpose}</p>
					</a>
				{/each}
			</div>
		</section>
	{/if}

	<!-- Clean Posts Header Bar: Sort Underline Tabs (left) + Search & Feed Dropdown (right) -->
	<div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
		<nav aria-label="Sort posts" class="flex items-center gap-3.5 text-xs">
			<a
				href={buildUrl({ sort: 'rising' })}
				class="border-b-2 pb-2 -mb-[9px] transition-colors {data.sort === 'rising'
					? 'border-[var(--accent)] font-semibold text-[var(--text-primary)]'
					: 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'}"
			>
				Rising
			</a>
			<a
				href={buildUrl({ sort: 'loved' })}
				class="border-b-2 pb-2 -mb-[9px] transition-colors {data.sort === 'loved'
					? 'border-[var(--accent)] font-semibold text-[var(--text-primary)]'
					: 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'}"
			>
				Loved
			</a>
			<a
				href={buildUrl({ sort: 'recommended' })}
				class="border-b-2 pb-2 -mb-[9px] transition-colors {data.sort === 'recommended'
					? 'border-[var(--accent)] font-semibold text-[var(--text-primary)]'
					: 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'}"
			>
				Recommended
			</a>
			<a
				href={buildUrl({ sort: 'newest' })}
				class="border-b-2 pb-2 -mb-[9px] transition-colors {data.sort === 'newest'
					? 'border-[var(--accent)] font-semibold text-[var(--text-primary)]'
					: 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'}"
			>
				New
			</a>
		</nav>

		<div class="ml-auto flex flex-wrap items-center gap-1.5">
			<div class="w-36 sm:w-44">
				<label for="global-search" class="sr-only">Search projects and tags</label>
				<input
					bind:this={searchInput}
					id="global-search"
					type="search"
					bind:value={searchQuery}
					placeholder="Search... (/)"
					class="w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
				/>
			</div>

			<div class="flex items-center gap-1 text-xs">
				<label for="feed-source-select" class="sr-only">Feed</label>
				<select
					id="feed-source-select"
					value={data.feed}
					onchange={(e) => goto(buildUrl({ feed: e.currentTarget.value }))}
					class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none cursor-pointer"
				>
					<option value="people">Users</option>
					<option value="ai">AI</option>
					<option value="hybrid">Hybrid</option>
				</select>
			</div>
		</div>
	</div>

	{#if visibleProjects.length === 0}
		<div class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center text-xs text-[var(--text-secondary)]">
			No projects match this filter yet.
			<a href="/submit" class="ml-1 text-[var(--accent)] underline">Drop the first one.</a>
		</div>
	{:else}
		{#each visibleProjects as project (project.id)}
			<FeedPostCard
				{project}
				activeSignals={data.userSignals[`project:${project.id}`] ?? []}
				myStackStatus={data.userStackMap[`project:${project.id}`] ?? null}
				isSignedIn={Boolean(data.user)}
				categoryHref={buildUrl({ substack: project.substackSlug })}
			/>
		{/each}

		{#if hasMore}
			<div
				bind:this={loadMoreSentinel}
				class="py-4 text-center text-[11px] font-mono text-[var(--text-muted)]"
			>
				Loading more tools ({visibleProjects.length} of {filteredProjects.length})...
			</div>
		{/if}
	{/if}
</div>
