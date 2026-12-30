<script lang="ts">
	import AddToStackButton from '$lib/components/AddToStackButton.svelte';
	import SignalBar from '$lib/components/SignalBar.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let searchQuery = $state('');
	let searchInput: HTMLInputElement | undefined = $state();

	let visibleProjects = $derived(
		data.projects.filter((p) => {
			if (!searchQuery.trim()) return true;
			const q = searchQuery.toLowerCase();
			return (
				p.name.toLowerCase().includes(q) ||
				p.tagline.toLowerCase().includes(q) ||
				p.tags.some((t) => t.toLowerCase().includes(q))
			);
		})
	);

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

<section class="mb-8 flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6">
	<div class="flex flex-wrap items-end justify-between gap-4">
		<div>
			<h1 class="text-2xl font-semibold tracking-tight">Discover real tools &amp; live stacks</h1>
			<p class="mt-1 text-sm text-[var(--text-secondary)]">
				High-signal discovery for developers, homelabbers, and tinkerers. Direct credit to creators.
			</p>
		</div>

		<div class="w-full sm:w-80">
			<label for="global-search" class="sr-only">Search projects and tags</label>
			<input
				bind:this={searchInput}
				id="global-search"
				type="search"
				bind:value={searchQuery}
				placeholder="Filter projects, tags... (press /)"
				class="w-full rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
			/>
		</div>
	</div>

	<div class="flex flex-wrap items-center justify-between gap-3">
		<div class="inline-flex rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 text-xs">
			<a
				href="/?feed=hybrid{data.substackSlug ? `&substack=${data.substackSlug}` : ''}"
				class="rounded-[var(--radius-sm)] px-3 py-1.5 font-medium transition-colors {data.feed === 'hybrid'
					? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
					: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
			>
				Hybrid Feed
			</a>
			<a
				href="/?feed=ai{data.substackSlug ? `&substack=${data.substackSlug}` : ''}"
				class="rounded-[var(--radius-sm)] px-3 py-1.5 font-medium transition-colors {data.feed === 'ai'
					? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
					: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
			>
				AI Feed
			</a>
			<a
				href="/?feed=people{data.substackSlug ? `&substack=${data.substackSlug}` : ''}"
				class="rounded-[var(--radius-sm)] px-3 py-1.5 font-medium transition-colors {data.feed === 'people'
					? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
					: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
			>
				People Feed
			</a>
		</div>

		<div class="flex flex-wrap items-center gap-1.5 text-xs">
			<a
				href="/?feed={data.feed}"
				class="rounded-full border px-2.5 py-1 {!data.substackSlug
					? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
					: 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'}"
			>
				All Substacks
			</a>
			{#each data.substacks as sub}
				<a
					href="/?feed={data.feed}&substack={sub.slug}"
					class="rounded-full border px-2.5 py-1 {data.substackSlug === sub.slug
						? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
						: 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'}"
				>
					{sub.name}
				</a>
			{/each}
		</div>
	</div>
</section>

<div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
	<div class="space-y-4 lg:col-span-2">
		{#if visibleProjects.length === 0}
			<div class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
				No projects match this filter yet.
			</div>
		{:else}
			{#each visibleProjects as project}
				<article
					class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)]"
				>
					<div class="flex flex-wrap items-start justify-between gap-2">
						<div>
							<div class="flex flex-wrap items-center gap-2">
								<h2 class="text-base font-semibold">
									<a
										href="/projects/{project.slug}"
										class="text-[var(--text-primary)] hover:text-[var(--accent)]"
									>
										{project.name}
									</a>
								</h2>
								<span
									class="rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide {project.feedSource === 'ai'
										? 'bg-indigo-500/15 text-indigo-300'
										: 'bg-emerald-500/15 text-emerald-300'}"
								>
									{project.feedSource === 'ai' ? 'AI Feed' : 'People Feed'}
								</span>
								<span class="rounded border border-[var(--border-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
									{project.substackName}
								</span>
							</div>
							<p class="mt-1.5 text-sm text-[var(--text-secondary)]">{project.tagline}</p>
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

					<div class="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
						<span>
							By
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

					{#if project.hardwareNotes}
						<p class="mt-2.5 text-xs text-[var(--text-muted)]">
							Hardware: <span class="text-[var(--text-secondary)]">{project.hardwareNotes}</span>
						</p>
					{/if}

					<div class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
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

						<div class="flex items-center gap-3 text-xs">
							<a
								href="/projects/{project.slug}"
								class="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
							>
								{project.commentCount} comment{project.commentCount === 1 ? '' : 's'} &middot; Details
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
				</article>
			{/each}
		{/if}
	</div>

	<aside class="space-y-6">
		<section
			id="stacks"
			class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
		>
			<h2 class="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				Purpose-Built Stacks
			</h2>
			<div class="mt-4 space-y-4">
				{#each data.stacks as stack}
					<div class="border-b border-[var(--border-subtle)] pb-4 last:border-b-0 last:pb-0">
						<div class="flex items-center justify-between gap-2">
							<h3 class="text-sm font-semibold">
								<a
									href="/stacks/{stack.slug}"
									class="text-[var(--text-primary)] hover:text-[var(--accent)]"
								>
									{stack.name}
								</a>
							</h3>
							<span class="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-medium uppercase text-indigo-300">
								{stack.tier}
							</span>
						</div>
						<p class="mt-1 text-xs text-[var(--text-secondary)]">{stack.purpose}</p>
						<p class="mt-2 text-[11px] text-[var(--text-muted)]">
							Used in {stack.usedInLabsCount} public Stack{stack.usedInLabsCount === 1 ? '' : 's'}
						</p>
						<div class="mt-3">
							<SignalBar
								targetType="stack"
								targetId={stack.id}
								initialCounts={{
									recommendCount: stack.recommendCount,
									visibilityCount: stack.visibilityCount,
									loveCount: stack.loveCount
								}}
								initialActive={data.userSignals[`stack:${stack.id}`] ?? []}
								isSignedIn={Boolean(data.user)}
								compact
							/>
						</div>
					</div>
				{/each}
			</div>
		</section>

		<section
			id="my-stack"
			class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
		>
			<div class="flex items-center justify-between gap-2">
				<h2 class="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
					Public Stacks
				</h2>
				<a href="/people" class="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]">
					Browse all -&gt;
				</a>
			</div>
			<div class="mt-4 space-y-3">
				{#each data.publicLabs as lab}
					<div>
						<div class="text-sm font-medium text-[var(--text-primary)]">
							{#if lab.username}
								<a href="/u/{lab.username}" class="hover:text-[var(--accent)]">
									{lab.name}
									<span class="font-mono text-xs text-[var(--text-muted)]">@{lab.username}</span>
								</a>
							{:else}
								{lab.name}
							{/if}
						</div>
						{#if lab.bio}
							<p class="mt-0.5 text-xs text-[var(--text-secondary)]">{lab.bio}</p>
						{/if}
					</div>
				{/each}
			</div>
		</section>
	</aside>
</div>
