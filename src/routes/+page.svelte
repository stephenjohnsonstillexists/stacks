<script lang="ts">
	import { goto } from '$app/navigation';
	import { CATEGORY_GROUPS, QUICK_CATEGORY_SLUGS } from '$lib/categories';
	import AddToStackButton from '$lib/components/AddToStackButton.svelte';
	import AvatarBadge from '$lib/components/AvatarBadge.svelte';
	import SignalBar from '$lib/components/SignalBar.svelte';
	import TrendingStacks from '$lib/components/TrendingStacks.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let searchQuery = $state('');
	let searchInput: HTMLInputElement | undefined = $state();
	let categoriesOpen = $state(false);

	let substackBySlug = $derived(new Map(data.substacks.map((s) => [s.slug, s])));

	let quickSubstacks = $derived(
		QUICK_CATEGORY_SLUGS.map((slug) => substackBySlug.get(slug)).filter(
			(s): s is NonNullable<typeof s> => Boolean(s)
		)
	);

	let groupedCategories = $derived(
		CATEGORY_GROUPS.map((group) => ({
			...group,
			items: group.slugs
				.map((slug) => substackBySlug.get(slug))
				.filter((s): s is NonNullable<typeof s> => Boolean(s))
		})).filter((g) => g.items.length > 0)
	);

	let activeSubstackName = $derived(
		data.substackSlug ? (substackBySlug.get(data.substackSlug)?.name ?? data.substackSlug) : null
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

	function surpriseMe() {
		const pool = visibleProjects.length > 0 ? visibleProjects : data.projects;
		if (pool.length === 0) return;
		const pick = pool[Math.floor(Math.random() * pool.length)];
		goto(`/projects/${pick.slug}`);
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

<!-- Hero Social Pulse Banner -->
<section
	class="relative mb-6 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
>
	<div
		aria-hidden="true"
		class="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full blur-3xl"
		style="background: var(--accent-soft);"
	></div>

	<div class="relative flex flex-wrap items-center justify-between gap-4">
		<div class="max-w-xl">
			<div class="mb-2 inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)]">
				<span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
				<span>
					{data.stats.projects} tools &middot; {data.stats.builders} public stacks &middot; {data.stats.takes} live takes
				</span>
			</div>
			<h1 class="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
				Where builders drop the coolest new tools &amp; real setups
			</h1>
			<p class="mt-1.5 text-sm text-[var(--text-secondary)]">
				Free speech, direct credit to creators, auditable installs, and zero algorithmic outrage.
			</p>
		</div>

		<div class="flex flex-wrap items-center gap-2.5">
			<button
				type="button"
				onclick={surpriseMe}
				class="rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
			>
				Surprise Me
			</button>
			<a
				href="/submit"
				class="rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:opacity-90"
			>
				+ Drop a Find
			</a>
		</div>
	</div>
</section>

<!-- Organized Categories Strip -->
<section class="mb-5">
	<div class="flex flex-wrap items-center gap-1.5 text-xs">
		<a
			href={buildUrl({ substack: '' })}
			class="rounded-full border px-2.5 py-1 transition-colors {!data.substackSlug
				? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--text-primary)]'
				: 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'}"
		>
			All
		</a>

		{#each quickSubstacks as sub}
			<a
				href={buildUrl({ substack: sub.slug })}
				class="rounded-full border px-2.5 py-1 transition-colors {data.substackSlug === sub.slug
					? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--text-primary)]'
					: 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'}"
			>
				{sub.name}
			</a>
		{/each}

		{#if activeSubstackName && !QUICK_CATEGORY_SLUGS.includes(data.substackSlug)}
			<span class="rounded-full border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-1 font-medium text-[var(--text-primary)]">
				{activeSubstackName}
			</span>
		{/if}

		<button
			type="button"
			onclick={() => (categoriesOpen = !categoriesOpen)}
			aria-expanded={categoriesOpen}
			class="rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1 font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
		>
			{categoriesOpen ? 'Hide Categories' : `All Categories (${data.substacks.length})`}
		</button>
	</div>

	{#if categoriesOpen}
		<div class="mt-3 grid grid-cols-1 gap-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each groupedCategories as group}
				<div>
					<h2 class="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
						{group.label}
					</h2>
					<div class="flex flex-col gap-1">
						{#each group.items as sub}
							<a
								href={buildUrl({ substack: sub.slug })}
								onclick={() => (categoriesOpen = false)}
								class="rounded-[var(--radius-sm)] px-2 py-1 text-xs transition-colors {data.substackSlug === sub.slug
									? 'bg-[var(--accent-soft)] font-medium text-[var(--text-primary)]'
									: 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'}"
							>
								{sub.name}
							</a>
						{/each}
					</div>
				</div>
			{/each}
		</div>
	{/if}
</section>

<!-- Main Social Feed + Community Pulse Sidebar -->
<div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
	<div class="space-y-4 lg:col-span-2">
		<!-- Search (left) + Feed & Sort Buttons (top right above posts) -->
		<div class="flex flex-wrap items-center justify-between gap-2.5">
			<div class="w-full sm:w-56">
				<label for="global-search" class="sr-only">Search projects and tags</label>
				<input
					bind:this={searchInput}
					id="global-search"
					type="search"
					bind:value={searchQuery}
					placeholder="Search tools, tags... (/)"
					class="w-full rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
				/>
			</div>

			<div class="ml-auto flex flex-wrap items-center justify-end gap-2">
				<div class="inline-flex rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
					<a
						href={buildUrl({ feed: 'hybrid' })}
						class="rounded-[var(--radius-sm)] px-2.5 py-1 font-medium transition-colors {data.feed === 'hybrid'
							? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
							: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
					>
						Hybrid
					</a>
					<a
						href={buildUrl({ feed: 'ai' })}
						class="rounded-[var(--radius-sm)] px-2.5 py-1 font-medium transition-colors {data.feed === 'ai'
							? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
							: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
					>
						AI Feed
					</a>
					<a
						href={buildUrl({ feed: 'people' })}
						class="rounded-[var(--radius-sm)] px-2.5 py-1 font-medium transition-colors {data.feed === 'people'
							? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
							: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
					>
						People
					</a>
				</div>

				<div class="inline-flex rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
					<a
						href={buildUrl({ sort: 'rising' })}
						class="rounded-[var(--radius-sm)] px-2 py-1 transition-colors {data.sort === 'rising'
							? 'bg-[var(--bg-elevated)] font-medium text-[var(--text-primary)]'
							: 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}"
					>
						Rising
					</a>
					<a
						href={buildUrl({ sort: 'loved' })}
						class="rounded-[var(--radius-sm)] px-2 py-1 transition-colors {data.sort === 'loved'
							? 'bg-[var(--bg-elevated)] font-medium text-[var(--text-primary)]'
							: 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}"
					>
						Loved
					</a>
					<a
						href={buildUrl({ sort: 'recommended' })}
						class="rounded-[var(--radius-sm)] px-2 py-1 transition-colors {data.sort === 'recommended'
							? 'bg-[var(--bg-elevated)] font-medium text-[var(--text-primary)]'
							: 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}"
					>
						Recommended
					</a>
					<a
						href={buildUrl({ sort: 'newest' })}
						class="rounded-[var(--radius-sm)] px-2 py-1 transition-colors {data.sort === 'newest'
							? 'bg-[var(--bg-elevated)] font-medium text-[var(--text-primary)]'
							: 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}"
					>
						New
					</a>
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
				<article
					class="group rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-all hover:border-[var(--border-strong)]"
				>
					<div class="flex items-stretch gap-4">
						<div class="min-w-0 flex-1">
							<!-- Social Provenance Row -->
							<div class="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
								<div class="flex items-center gap-2">
									{#if project.feedSource === 'people' && project.submitterName}
										<AvatarBadge name={project.submitterName} size="xs" />
										<span class="text-[var(--text-muted)]">
											Dropped by
											{#if project.submitterUsername}
												<a
													href="/u/{project.submitterUsername}"
													class="font-medium text-[var(--text-secondary)] hover:text-[var(--accent)]"
												>
													@{project.submitterUsername}
												</a>
											{:else}
												<span class="font-medium text-[var(--text-secondary)]">
													{project.submitterName}
												</span>
											{/if}
										</span>
									{:else}
										<span
											class="inline-flex h-5 w-5 items-center justify-center rounded-full border border-indigo-400/30 bg-indigo-500/20 text-[10px] font-bold text-indigo-300"
										>
											AI
										</span>
										<span class="text-[var(--text-muted)]">Spotted by AI Feed</span>
									{/if}
									<span class="text-[var(--text-muted)]">&middot; {timeAgo(project.createdAt)}</span>
								</div>

								<div class="flex items-center gap-1.5">
									{#if project.sourceOrigin === 'distrowatch' && project.externalRank}
										<span class="rounded-full border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-[10px] font-mono font-semibold text-amber-400">
											DistroWatch #{project.externalRank}
										</span>
									{:else if project.sourceOrigin && project.sourceOrigin !== 'community'}
										<span class="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-mono uppercase text-[var(--text-muted)]">
											{project.sourceOrigin}
										</span>
									{/if}
									<a
										href={buildUrl({ substack: project.substackSlug })}
										class="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
									>
										{project.substackName}
									</a>
								</div>
							</div>

							<!-- Main Content -->
							<div class="flex flex-wrap items-start justify-between gap-3">
								<div class="min-w-0 flex-1">
									<h2 class="text-lg font-semibold tracking-tight">
										<a
											href="/projects/{project.slug}"
											class="text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors"
										>
											{project.name}
										</a>
									</h2>
									<p class="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
										{project.tagline}
									</p>
								</div>

								<a
									href={project.sourceUrl}
									target="_blank"
									rel="noopener noreferrer"
									class="shrink-0 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
								>
									Original Source -&gt;
								</a>
							</div>

							<!-- Attribution & Tags -->
							<div class="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
								<span>
									Built by
									<a
										href={project.creatorUrl}
										target="_blank"
										rel="noopener noreferrer"
										class="text-[var(--text-secondary)] underline decoration-[var(--border-strong)] hover:text-[var(--text-primary)]"
									>
										{project.creatorName}
									</a>
								</span>
								{#if project.license}
									<span>&middot; {project.license}</span>
								{/if}
								{#each project.tags as tag}
									<span class="rounded bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]">
										#{tag}
									</span>
								{/each}
							</div>

							<!-- Inline Community Take Preview -->
							{#if project.latestTake}
								<a
									href="/projects/{project.slug}"
									class="mt-3.5 flex items-start gap-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3 hover:border-[var(--border-strong)]"
								>
									<AvatarBadge name={project.latestTake.authorName} size="xs" />
									<div class="min-w-0 flex-1 text-xs">
										<span class="font-medium text-[var(--text-secondary)]">
											{project.latestTake.authorUsername
												? `@${project.latestTake.authorUsername}`
												: project.latestTake.authorName}
										</span>
										<span class="ml-1.5 text-[var(--text-muted)]">
											&ldquo;{project.latestTake.body}&rdquo;
										</span>
									</div>
								</a>
							{/if}

							<!-- Card Footer -->
							<div class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3 text-xs">
								<a
									href="/projects/{project.slug}"
									class="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
								>
									{project.commentCount} take{project.commentCount === 1 ? '' : 's'} &middot; Install &amp; Alternatives -&gt;
								</a>
								<AddToStackButton
									targetType="project"
									targetId={project.id}
									initialStatus={data.userStackMap[`project:${project.id}`] ?? null}
									isSignedIn={Boolean(data.user)}
									compact
								/>
							</div>
						</div>

						<!-- Vertical Icon-Only 3-Signal Right Rail (Centered) -->
						<div class="flex shrink-0 items-center border-l border-[var(--border-subtle)] pl-3">
							<SignalBar
								targetType="project"
								targetId={project.id}
								initialCounts={{
									recommendCount: project.recommendCount,
									visibilityCount: project.visibilityCount,
									loveCount: project.loveCount
								}}
								initialActive={data.userSignals[`project:${project.id}`] ?? []}
								isSignedIn={Boolean(data.user)}
							/>
						</div>
					</div>
				</article>
			{/each}
		{/if}
	</div>

	<!-- Right Community Sidebar -->
	<aside class="space-y-6">
		<!-- Top Ranked Stacks (Metric + Time Interval Dropdowns) -->
		<TrendingStacks
			initialStacks={data.stacks}
			userSignals={data.userSignals}
			isSignedIn={Boolean(data.user)}
		/>

		<!-- Latest Takes (Live Discussion Pulse) -->
		<section class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
			<div class="flex items-center justify-between">
				<h2 class="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
					Latest Takes
				</h2>
				<span class="inline-flex items-center gap-1 text-[10px] text-emerald-400">
					<span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
					Live
				</span>
			</div>

			<div class="mt-4 space-y-3.5">
				{#each data.latestTakes as take}
					<a
						href="/projects/{take.projectSlug}"
						class="block rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3 transition-colors hover:border-[var(--border-strong)]"
					>
						<div class="flex items-center justify-between gap-2 text-[11px]">
							<div class="flex items-center gap-1.5">
								<AvatarBadge name={take.authorName} size="xs" />
								<span class="font-medium text-[var(--text-primary)]">
									{take.authorUsername ? `@${take.authorUsername}` : take.authorName}
								</span>
							</div>
							<span class="text-[var(--text-muted)]">{timeAgo(take.createdAt)}</span>
						</div>
						<p class="mt-1.5 line-clamp-2 text-xs text-[var(--text-secondary)]">
							{take.body}
						</p>
						<p class="mt-1.5 text-[11px] font-medium text-[var(--accent)]">
							on {take.projectName} -&gt;
						</p>
					</a>
				{/each}
			</div>
		</section>

		<!-- Active Builders (Public Stacks) -->
		<section
			id="my-stack"
			class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
		>
			<div class="flex items-center justify-between gap-2">
				<h2 class="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
					Active Builders
				</h2>
				<a href="/people" class="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]">
					All -&gt;
				</a>
			</div>
			<div class="mt-4 space-y-3">
				{#each data.publicLabs as lab}
					<a
						href={lab.username ? `/u/${lab.username}` : '/people'}
						class="flex items-start gap-2.5 rounded-[var(--radius-sm)] p-1.5 -mx-1.5 transition-colors hover:bg-[var(--bg-base)]"
					>
						<AvatarBadge name={lab.name} size="md" />
						<div class="min-w-0 flex-1">
							<div class="text-sm font-medium text-[var(--text-primary)]">
								{lab.name}
								{#if lab.username}
									<span class="font-mono text-xs text-[var(--text-muted)]">@{lab.username}</span>
								{/if}
							</div>
							{#if lab.bio}
								<p class="mt-0.5 line-clamp-2 text-xs text-[var(--text-secondary)]">{lab.bio}</p>
							{/if}
						</div>
					</a>
				{/each}
			</div>
		</section>
	</aside>
</div>
