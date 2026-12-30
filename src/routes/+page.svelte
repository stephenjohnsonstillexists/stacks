<script lang="ts">
	import { goto } from '$app/navigation';
	import FeedPostCard from '$lib/components/FeedPostCard.svelte';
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
	{#if activeSubstackName}
		<div class="flex items-center gap-2 text-xs">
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
	<div class="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-2">
		<nav aria-label="Sort posts" class="flex items-center gap-4 text-xs">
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
		<div class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center text-xs text-[var(--text-secondary)]">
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
