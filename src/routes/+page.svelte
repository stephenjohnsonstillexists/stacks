<script lang="ts">
	import { goto } from '$app/navigation';
	import AvatarBadge from '$lib/components/AvatarBadge.svelte';
	import FeedPostCard from '$lib/components/FeedPostCard.svelte';
	import TrendingStacks from '$lib/components/TrendingStacks.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let searchQuery = $state('');
	let searchInput: HTMLInputElement | undefined = $state();

	let activeSubstackName = $derived(
		data.substackSlug
			? (data.substacks.find((s) => s.slug === data.substackSlug)?.name ?? data.substackSlug)
			: null
	);

	let visibleProjects = $derived(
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

	function buildUrl(params: { feed?: string; sort?: string; substack?: string }) {
		const f = params.feed ?? data.feed;
		const s = params.sort ?? data.sort;
		const sub = params.substack !== undefined ? params.substack : data.substackSlug;
		const qs = new URLSearchParams();
		if (f && f !== 'hybrid') qs.set('feed', f);
		if (s && s !== 'rising') qs.set('sort', s);
		if (sub) qs.set('substack', sub);
		const str = qs.toString();
		return str ? `/?${str}` : '/';
	}

	function timeAgo(value: Date | string): string {
		const date = typeof value === 'string' ? new Date(value) : value;
		const diffMins = Math.max(1, Math.floor((Date.now() - date.getTime()) / 60000));
		if (diffMins < 60) return `${diffMins}m ago`;
		const diffHours = Math.floor(diffMins / 60);
		if (diffHours < 24) return `${diffHours}h ago`;
		const diffDays = Math.floor(diffHours / 24);
		return `${diffDays}d ago`;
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

<!-- Full-Bleed Split Layout: Posts Column + Flush Right Permanent Rail -->
<div class="grid min-h-[calc(100vh-3.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px]">
	<div class="min-w-0 px-4 py-5 sm:px-6">
		<div class="mx-auto max-w-4xl space-y-2.5">
			<!-- Active category filter chip (only shown when filtering by a category) -->
			{#if activeSubstackName}
				<div class="mb-2 flex items-center gap-2 text-xs">
					<span class="text-[var(--text-muted)]">Category:</span>
					<span class="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-medium text-[var(--text-primary)]">
						{activeSubstackName}
						<a href={buildUrl({ substack: '' })} aria-label="Clear category filter" class="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
							&times;
						</a>
					</span>
				</div>
			{/if}

			<!-- Clean Posts Header Bar: Sort Underline Tabs (left) + Search & Feed Dropdown (right) -->
		<div class="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-2.5">
			<nav aria-label="Sort posts" class="flex items-center gap-4 text-xs">
				<a
					href={buildUrl({ sort: 'rising' })}
					class="border-b-2 pb-2 -mb-[11px] transition-colors {data.sort === 'rising'
						? 'border-[var(--accent)] font-semibold text-[var(--text-primary)]'
						: 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'}"
				>
					Rising
				</a>
				<a
					href={buildUrl({ sort: 'loved' })}
					class="border-b-2 pb-2 -mb-[11px] transition-colors {data.sort === 'loved'
						? 'border-[var(--accent)] font-semibold text-[var(--text-primary)]'
						: 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'}"
				>
					Loved
				</a>
				<a
					href={buildUrl({ sort: 'recommended' })}
					class="border-b-2 pb-2 -mb-[11px] transition-colors {data.sort === 'recommended'
						? 'border-[var(--accent)] font-semibold text-[var(--text-primary)]'
						: 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'}"
				>
					Recommended
				</a>
				<a
					href={buildUrl({ sort: 'newest' })}
					class="border-b-2 pb-2 -mb-[11px] transition-colors {data.sort === 'newest'
						? 'border-[var(--accent)] font-semibold text-[var(--text-primary)]'
						: 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'}"
				>
					New
				</a>
			</nav>

			<div class="ml-auto flex flex-wrap items-center gap-2">
				<div class="w-44 sm:w-52">
					<label for="global-search" class="sr-only">Search projects and tags</label>
					<input
						bind:this={searchInput}
						id="global-search"
						type="search"
						bind:value={searchQuery}
						placeholder="Search tools... (/)"
						class="w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
					/>
				</div>

				<div class="flex items-center gap-1.5 text-xs">
					<label for="feed-source-select" class="text-[11px] text-[var(--text-muted)]">Feed</label>
					<select
						id="feed-source-select"
						value={data.feed}
						onchange={(e) => goto(buildUrl({ feed: e.currentTarget.value }))}
						class="rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none cursor-pointer"
					>
						<option value="people">Users</option>
						<option value="ai">AI</option>
						<option value="hybrid">Hybrid</option>
					</select>
				</div>
			</div>
		</div>
		{#if visibleProjects.length === 0}
			<div class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
				No projects match this filter yet.
				<a href="/submit" class="ml-1 text-[var(--accent)] underline">Drop the first one.</a>
			</div>
		{:else}
			{#each visibleProjects as project}
				<FeedPostCard
					{project}
					activeSignals={data.userSignals[`project:${project.id}`] ?? []}
					myStackStatus={data.userStackMap[`project:${project.id}`] ?? null}
					isSignedIn={Boolean(data.user)}
					categoryHref={buildUrl({ substack: project.substackSlug })}
				/>
				{/each}
			{/if}
		</div>
	</div>

	<!-- Permanent Flush Right Rail (Full-height, edge-to-edge, dividing line, distinct rail color) -->
	<aside
		class="border-t border-[var(--border-strong)] bg-[var(--bg-rail)] lg:border-t-0 lg:border-l lg:border-[var(--border-strong)]"
	>
		<div class="space-y-4 p-4 lg:sticky lg:top-14">
		<!-- Ranked Stacks (Permanent Fixture) -->
		<TrendingStacks
			initialStacks={data.stacks}
			userSignals={data.userSignals}
			isSignedIn={Boolean(data.user)}
		/>

		<!-- Latest Takes -->
		<section class="pb-4 border-b border-[var(--border-subtle)]">
			<div class="flex items-center justify-between">
				<h2 class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
					Latest Takes
				</h2>
				<span class="inline-flex items-center gap-1 text-[10px] text-emerald-400">
					<span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
					Live
				</span>
			</div>

			<div class="mt-2.5 space-y-2">
				{#each data.latestTakes.slice(0, 4) as take}
					<a
						href="/projects/{take.projectSlug}"
						class="block rounded-[var(--radius-sm)] px-2 py-1.5 -mx-2 transition-colors hover:bg-[var(--bg-surface)]"
					>
						<div class="flex items-center justify-between gap-2 text-[10px]">
							<span class="font-medium text-[var(--text-primary)]">
								{take.authorUsername ? `@${take.authorUsername}` : take.authorName}
								<span class="font-normal text-[var(--text-muted)]">on {take.projectName}</span>
							</span>
							<span class="shrink-0 text-[var(--text-muted)]">{timeAgo(take.createdAt)}</span>
						</div>
						<p class="mt-0.5 line-clamp-2 text-[11px] text-[var(--text-secondary)]">
							{take.body}
						</p>
					</a>
				{/each}
			</div>
		</section>

		<!-- Active Builders -->
		<section id="my-stack">
			<div class="flex items-center justify-between gap-2">
				<h2 class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
					Builders
				</h2>
				<a href="/people" class="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]">
					All -&gt;
				</a>
			</div>
			<div class="mt-2 space-y-1.5">
				{#each data.publicLabs as lab}
					<a
						href={lab.username ? `/u/${lab.username}` : '/people'}
						class="flex items-center gap-2 rounded-[var(--radius-sm)] px-1.5 py-1 -mx-1.5 transition-colors hover:bg-[var(--bg-surface)]"
					>
						<AvatarBadge name={lab.name} size="xs" />
						<span class="truncate text-xs font-medium text-[var(--text-primary)]">{lab.name}</span>
						{#if lab.username}
							<span class="font-mono text-[10px] text-[var(--text-muted)]">@{lab.username}</span>
						{/if}
					</a>
				{/each}
			</div>
		</section>
		</div>
	</aside>
</div>
