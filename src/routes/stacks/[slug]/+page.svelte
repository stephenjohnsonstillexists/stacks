<script lang="ts">
	import AddToStackButton from '$lib/components/AddToStackButton.svelte';
	import CommentSection from '$lib/components/CommentSection.svelte';
	import InstallTabs from '$lib/components/InstallTabs.svelte';
	import PlatformIcons from '$lib/components/PlatformIcons.svelte';
	import ReportButton from '$lib/components/ReportButton.svelte';
	import SignalBar from '$lib/components/SignalBar.svelte';
	import { downloadTextFile, trackDownload } from '$lib/downloads';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let installModalOpen = $state(false);

	let uniquePlatforms = $derived.by(() => {
		const set = new Set<string>();
		for (const c of data.components) {
			for (const p of c.projectPlatforms) set.add(p.toLowerCase());
		}
		return [...set];
	});

	function handleWindowKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && installModalOpen) {
			installModalOpen = false;
		}
	}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<div class="mb-3 flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
	<div class="flex items-center gap-2">
		<a href="/" class="hover:text-[var(--text-primary)]">&lt;- Back</a>
		<span>&middot;</span>
		<span>Stacks</span>
		{#if data.substack}
			<span>&middot;</span>
			<a href="/?substack={data.substack.slug}" class="hover:text-[var(--text-primary)]">
				{data.substack.name}
			</a>
		{/if}
	</div>
	<a
		href="/stacks/new"
		class="text-[11px] font-medium text-[var(--accent)] hover:underline"
	>
		+ New Stack
	</a>
</div>

<article class="stacks-gloss-card min-w-0 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4">
	<!-- Header -->
	<div class="flex flex-wrap items-start justify-between gap-3">
		<div class="min-w-0 flex-1">
			<div class="flex flex-wrap items-center gap-2">
				<h1 class="text-lg font-bold tracking-tight text-[var(--text-primary)]">
					{data.stack.name}
				</h1>
				<span class="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[var(--accent)]">
					{data.stack.tier}
				</span>
			</div>

			{#if data.forkedFrom}
				<p class="mt-0.5 text-[11px] text-[var(--text-muted)]">
					Forked from
					<a href="/stacks/{data.forkedFrom.slug}" class="text-[var(--accent)] hover:underline">
						{data.forkedFrom.name}
					</a>
				</p>
			{/if}
		</div>

		<div class="flex flex-wrap items-center gap-1.5">
			{#if data.stack.installCompose}
				<button
					type="button"
					onclick={() => {
						trackDownload('stack', data.stack.id);
						downloadTextFile(`${data.stack.slug}-compose.yaml`, data.stack.installCompose ?? '');
					}}
					class="stacks-shimmer-btn stacks-spring inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-medium text-white hover:opacity-90 cursor-pointer"
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2.2"
						stroke-linecap="round"
						stroke-linejoin="round"
						class="h-3.5 w-3.5"
						aria-hidden="true"
					>
						<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
						<polyline points="7 10 12 15 17 10" />
						<line x1="12" y1="15" x2="12" y2="3" />
					</svg>
					<span>compose.yaml</span>
				</button>
			{/if}

			{#if data.stack.installCompose || data.stack.installGuide}
				<button
					type="button"
					onclick={() => (installModalOpen = true)}
					class="rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
				>
					Install Guidance
				</button>
			{/if}

			<a
				href="/stacks/new?fork={data.stack.slug}"
				class="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
			>
				Fork Stack
			</a>

			<AddToStackButton
				targetType="stack"
				targetId={data.stack.id}
				initialStatus={data.myStackStatus}
				isSignedIn={Boolean(data.user)}
				iconOnly
			/>
		</div>
	</div>

	<p class="mt-2 text-sm leading-snug text-[var(--text-primary)]">{data.stack.purpose}</p>
	{#if data.stack.description && data.stack.description !== data.stack.purpose}
		<p class="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
			{data.stack.description}
		</p>
	{/if}

	<div class="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[var(--text-muted)]">
		{#if uniquePlatforms.length > 0}
			<PlatformIcons platforms={uniquePlatforms} size="md" />
			<span>&middot;</span>
		{/if}
		<span class="font-mono">{data.components.length} tools</span>
		<span>&middot;</span>
		<span class="font-mono">{data.stack.usedInLabsCount} labs</span>
	</div>

	<!-- Components List -->
	<div class="mt-3.5 border-t border-[var(--border-subtle)] pt-3">
		<h2 class="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
			Components
		</h2>
		<div class="divide-y divide-[var(--border-subtle)] rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)]">
			{#each data.components as comp}
				<div class="flex items-start justify-between gap-3 px-3 py-2">
					<div class="min-w-0 flex-1">
						<div class="flex flex-wrap items-center gap-1.5">
							<a
								href="/projects/{comp.projectSlug}"
								class="text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
							>
								{comp.projectName}
							</a>
							<span class="rounded bg-[var(--bg-elevated)] px-1.5 py-0 text-[10px] text-[var(--text-secondary)]">
								{comp.role}
							</span>
						</div>
						<p class="mt-0.5 line-clamp-1 text-[11px] text-[var(--text-muted)]">
							{comp.projectTagline}
						</p>
					</div>
					<a
						href={comp.projectSourceUrl}
						target="_blank"
						rel="noopener noreferrer"
						class="shrink-0 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
					>
						Source -&gt;
					</a>
				</div>
			{/each}
		</div>
	</div>

	<!-- Engagement Strip -->
	<div class="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-y border-[var(--border-subtle)] py-2">
		<div class="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
			<span class="font-mono text-[11px] text-[var(--text-muted)]">
				{data.comments.length} {data.comments.length === 1 ? 'reply' : 'replies'}
			</span>
			<SignalBar
				targetType="stack"
				targetId={data.stack.id}
				initialCounts={{
					recommendCount: data.stack.recommendCount,
					visibilityCount: data.stack.visibilityCount,
					loveCount: data.stack.loveCount
				}}
				initialActive={data.activeSignals}
				isSignedIn={Boolean(data.user)}
				orientation="horizontal"
				compact
			/>
		</div>

		<ReportButton
			targetType="stack"
			targetId={data.stack.id}
			targetLabel={data.stack.name}
			isSignedIn={Boolean(data.user)}
		/>
	</div>

	<!-- Unified Comments -->
	<CommentSection
		targetType="stack"
		targetId={data.stack.id}
		initialComments={data.comments}
		isSignedIn={Boolean(data.user)}
		currentUserName={data.user?.name ?? null}
	/>
</article>

{#if installModalOpen}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
		<button
			type="button"
			aria-label="Close Install Guidance backdrop"
			onclick={() => (installModalOpen = false)}
			class="fixed inset-0 cursor-default"
		></button>
		<div
			role="dialog"
			aria-modal="true"
			aria-label="Install Guidance for {data.stack.name}"
			class="relative z-10 max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-2xl"
		>
			<div class="mb-4 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
				<div>
					<h2 class="text-sm font-semibold text-[var(--text-primary)]">
						Install Guidance: {data.stack.name}
					</h2>
					<p class="mt-0.5 text-[11px] text-[var(--text-muted)]">
						Auditable Compose &amp; setup steps. Always inspect before running.
					</p>
				</div>
				<button
					type="button"
					onclick={() => (installModalOpen = false)}
					class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
				>
					Close
				</button>
			</div>

			<InstallTabs
				recommended={data.stack.installCompose}
				manual={data.stack.installGuide}
			/>
		</div>
	</div>
{/if}
