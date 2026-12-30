<script lang="ts">
	import AddToStackButton from '$lib/components/AddToStackButton.svelte';
	import AvatarBadge from '$lib/components/AvatarBadge.svelte';
	import CommentSection from '$lib/components/CommentSection.svelte';
	import InstallTabs from '$lib/components/InstallTabs.svelte';
	import SignalBar from '$lib/components/SignalBar.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let installModalOpen = $state(false);

	let hasInstallGuidance = $derived(
		Boolean(
			data.project.installEasy ||
				data.project.installRecommended ||
				data.project.installSecure ||
				data.project.installManual
		)
	);

	function formatTimestamp(d: Date | string): string {
		const date = typeof d === 'string' ? new Date(d) : d;
		return date.toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		});
	}

	function handleWindowKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && installModalOpen) {
			installModalOpen = false;
		}
	}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<div class="mb-4 flex items-center gap-2 text-xs text-[var(--text-muted)]">
	<a href="/" class="hover:text-[var(--text-primary)]">&lt;- Back</a>
	<span>&middot;</span>
	<a href="/?substack={data.project.substackSlug}" class="hover:text-[var(--text-primary)]">
		{data.project.substackName}
	</a>
</div>

<div class="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
	<!-- Unified X-Style Single Thread Column (Post + Reply Composer + Comments) -->
	<article class="min-w-0">
		<!-- Post Author / Tool Header -->
		<div class="flex items-start justify-between gap-3">
			<div class="flex items-center gap-3">
				{#if data.project.feedSource === 'people' && data.project.submitterName}
					{#if data.project.submitterUsername}
						<a href="/u/{data.project.submitterUsername}">
							<AvatarBadge name={data.project.submitterName} size="md" />
						</a>
					{:else}
						<AvatarBadge name={data.project.submitterName} size="md" />
					{/if}
					<div>
						<div class="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
							{#if data.project.submitterUsername}
								<a href="/u/{data.project.submitterUsername}" class="hover:underline">
									{data.project.submitterName}
								</a>
							{:else}
								<span>{data.project.submitterName}</span>
							{/if}
						</div>
						<div class="font-mono text-xs text-[var(--text-muted)]">
							{data.project.submitterUsername ? `@${data.project.submitterUsername}` : 'People Feed'}
						</div>
					</div>
				{:else}
					<span
						class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--accent)] bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)]"
					>
						AI
					</span>
					<div>
						<div class="text-sm font-semibold text-[var(--text-primary)]">Stacks AI</div>
						<div class="font-mono text-xs text-[var(--text-muted)]">
							@{data.project.sourceOrigin !== 'community' ? data.project.sourceOrigin : 'ai'}
						</div>
					</div>
				{/if}
			</div>

			<!-- Compact Top-Right Actions -->
			<div class="flex flex-wrap items-center gap-2">
				<button
					type="button"
					onclick={() => (installModalOpen = true)}
					class="rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
				>
					Install Guidance
				</button>

				<a
					href={data.project.sourceUrl}
					target="_blank"
					rel="noopener noreferrer"
					class="rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
				>
					Source -&gt;
				</a>

				<AddToStackButton
					targetType="project"
					targetId={data.project.id}
					initialStatus={data.myStackStatus}
					isSignedIn={Boolean(data.user)}
					iconOnly
				/>
			</div>
		</div>

		<!-- Tool Title & Body (Flows seamlessly like an X post) -->
		<div class="mt-4">
			<div class="flex flex-wrap items-baseline gap-2">
				<h1 class="text-xl font-bold tracking-tight text-[var(--text-primary)]">
					<a
						href={data.project.creatorUrl}
						target="_blank"
						rel="noopener noreferrer"
						class="font-normal text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
					>
						{data.project.creatorName}
					</a>
					<span class="mx-0.5 text-[var(--text-muted)]">/</span>
					<span>{data.project.name}</span>
				</h1>

				{#if data.project.sourceOrigin === 'distrowatch' && data.project.externalRank}
					<span class="rounded border border-amber-500/30 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-amber-400">
						DistroWatch #{data.project.externalRank}
					</span>
				{/if}
			</div>

			<p class="mt-2 text-[15px] leading-relaxed text-[var(--text-primary)]">
				{data.project.tagline}
			</p>

			{#if data.project.description && data.project.description !== data.project.tagline}
				<p class="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
					{data.project.description}
				</p>
			{/if}

			{#if data.project.hardwareNotes}
				<p class="mt-3 text-xs text-[var(--text-muted)]">
					<span class="font-medium text-[var(--text-secondary)]">Hardware:</span>
					{data.project.hardwareNotes}
				</p>
			{/if}

			<!-- Tags + Timestamp Metadata Strip (X-style) -->
			<div class="mt-3.5 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
				<span>{formatTimestamp(data.project.createdAt)}</span>
				{#if data.project.license}
					<span>&middot;</span>
					<span class="font-mono text-[var(--text-secondary)]">{data.project.license}</span>
				{/if}
				{#if data.project.platforms.length > 0}
					<span>&middot;</span>
					<span class="font-mono">{data.project.platforms.join(' / ')}</span>
				{/if}
				{#each data.project.tags as tag}
					<span class="text-[var(--accent)]">#{tag}</span>
				{/each}
			</div>
		</div>

		<!-- Engagement & Signals Strip (Hairline Top & Bottom like X) -->
		<div class="mt-4 flex flex-wrap items-center justify-between gap-3 border-y border-[var(--border-subtle)] py-2.5">
			<div class="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
				<span class="inline-flex items-center gap-1.5">
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						class="h-4 w-4 text-[var(--text-muted)]"
						aria-hidden="true"
					>
						<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
					</svg>
					<span class="font-mono">{data.comments.length}</span>
				</span>

				<SignalBar
					targetType="project"
					targetId={data.project.id}
					initialCounts={{
						recommendCount: data.project.recommendCount,
						visibilityCount: data.project.visibilityCount,
						loveCount: data.project.loveCount
					}}
					initialActive={data.activeSignals}
					isSignedIn={Boolean(data.user)}
					orientation="horizontal"
					compact
				/>
			</div>

			<div class="flex items-center gap-3 text-xs">
				{#if data.project.homepageUrl && data.project.homepageUrl !== data.project.sourceUrl}
					<a
						href={data.project.homepageUrl}
						target="_blank"
						rel="noopener noreferrer"
						class="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
					>
						Website -&gt;
					</a>
				{/if}
			</div>
		</div>

		<!-- Unified Reply Composer & Comments Thread (Directly attached, zero separate bubble) -->
		<CommentSection
			targetType="project"
			targetId={data.project.id}
			initialComments={data.comments}
			isSignedIn={Boolean(data.user)}
			currentUserName={data.user?.name ?? null}
		/>
	</article>

	<!-- Clean Right Context Rail -->
	<aside class="space-y-5 lg:border-l lg:border-[var(--border-subtle)] lg:pl-5">
		<section class="pb-4 border-b border-[var(--border-subtle)]">
			<h2 class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				Alternatives ({data.alternatives.length})
			</h2>
			{#if data.alternatives.length === 0}
				<p class="mt-2 text-xs text-[var(--text-muted)]">No alternatives linked yet.</p>
			{:else}
				<div class="mt-2.5 space-y-2.5">
					{#each data.alternatives as alt}
						<a
							href="/projects/{alt.altSlug}"
							class="block rounded-[var(--radius-sm)] px-2 py-1.5 -mx-2 transition-colors hover:bg-[var(--bg-surface)]"
						>
							<div class="flex items-center justify-between gap-2">
								<span class="text-xs font-semibold text-[var(--text-primary)]">{alt.altName}</span>
								{#if alt.altLicense}
									<span class="text-[10px] font-mono text-[var(--text-muted)]">{alt.altLicense}</span>
								{/if}
							</div>
							<p class="mt-0.5 text-[11px] text-[var(--text-secondary)]">{alt.reason}</p>
						</a>
					{/each}
				</div>
			{/if}
		</section>

		{#if data.forks.length > 0}
			<section class="pb-4 border-b border-[var(--border-subtle)]">
				<h2 class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
					Fork Lineage ({data.forks.length})
				</h2>
				<div class="mt-2.5 space-y-2.5">
					{#each data.forks as fork}
						{#if fork.otherProject}
							<a
								href="/projects/{fork.otherProject.slug}"
								class="block rounded-[var(--radius-sm)] px-2 py-1.5 -mx-2 transition-colors hover:bg-[var(--bg-surface)]"
							>
								<div class="flex items-center justify-between gap-2">
									<span class="text-xs font-semibold text-[var(--text-primary)]">
										{fork.otherProject.name}
									</span>
									<span class="text-[10px] uppercase text-[var(--accent)]">
										{fork.direction === 'upstream' ? 'Upstream' : fork.forkType.replace('_', ' ')}
									</span>
								</div>
								<p class="mt-0.5 text-[11px] text-[var(--text-secondary)]">{fork.summary}</p>
							</a>
						{/if}
					{/each}
				</div>
			</section>
		{/if}

		{#if data.usedInStacks.length > 0}
			<section>
				<h2 class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
					Used In Stacks
				</h2>
				<div class="mt-2.5 space-y-2">
					{#each data.usedInStacks as s}
						<a
							href="/stacks/{s.slug}"
							class="block rounded-[var(--radius-sm)] px-2 py-1.5 -mx-2 transition-colors hover:bg-[var(--bg-surface)]"
						>
							<div class="flex items-center justify-between gap-2">
								<span class="text-xs font-semibold text-[var(--text-primary)]">{s.name}</span>
								<span class="text-[10px] uppercase text-[var(--accent)]">{s.tier}</span>
							</div>
							<p class="mt-0.5 text-[11px] text-[var(--text-muted)]">Role: {s.role}</p>
						</a>
					{/each}
				</div>
			</section>
		{/if}
	</aside>
</div>

<!-- Install Guidance Pop-Out Modal -->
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
			aria-label="Install Guidance for {data.project.name}"
			class="relative z-10 w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-2xl"
		>
			<div class="mb-4 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
				<div>
					<h2 class="text-sm font-semibold text-[var(--text-primary)]">
						Install Guidance: {data.project.name}
					</h2>
					<p class="mt-0.5 text-[11px] text-[var(--text-muted)]">
						Auditable commands and Compose snippets. Always review before running.
					</p>
				</div>
				<button
					type="button"
					onclick={() => (installModalOpen = false)}
					class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
				>
					Close
				</button>
			</div>

			{#if hasInstallGuidance}
				<InstallTabs
					easy={data.project.installEasy}
					recommended={data.project.installRecommended}
					secure={data.project.installSecure}
					manual={data.project.installManual}
				/>
			{:else}
				<p class="text-xs text-[var(--text-secondary)]">
					No install snippet added yet. Check the upstream
					<a
						href={data.project.sourceUrl}
						target="_blank"
						rel="noopener noreferrer"
						class="text-[var(--accent)] underline"
					>
						Original Source
					</a>
					for official setup instructions.
				</p>
			{/if}

			{#if data.project.hardwareNotes}
				<p class="mt-4 text-xs text-[var(--text-muted)]">
					<span class="font-medium text-[var(--text-secondary)]">Hardware Notes:</span>
					{data.project.hardwareNotes}
				</p>
			{/if}
		</div>
	</div>
{/if}
