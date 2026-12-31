<script lang="ts">
	import AddToStackButton from '$lib/components/AddToStackButton.svelte';
	import AlternativesPanel from '$lib/components/AlternativesPanel.svelte';
	import AvatarBadge from '$lib/components/AvatarBadge.svelte';
	import CommentSection from '$lib/components/CommentSection.svelte';
	import InstallTabs from '$lib/components/InstallTabs.svelte';
	import PlatformIcons from '$lib/components/PlatformIcons.svelte';
	import ReportButton from '$lib/components/ReportButton.svelte';
	import SignalBar from '$lib/components/SignalBar.svelte';
	import { downloadTextFile, getDirectDownload, trackDownload } from '$lib/downloads';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let installModalOpen = $state(false);

	let directDownload = $derived(getDirectDownload(data.project));
	let composeArtifact = $derived(
		data.project.installRecommended?.includes('services:')
			? data.project.installRecommended
			: data.project.installSecure?.includes('services:')
				? data.project.installSecure
				: null
	);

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

<div class="mb-3 flex items-center gap-2 text-xs text-[var(--text-muted)]">
	<a href="/" class="hover:text-[var(--text-primary)]">&lt;- Back</a>
	<span>&middot;</span>
	<a href="/?substack={data.project.substackSlug}" class="hover:text-[var(--text-primary)]">
		{data.project.substackName}
	</a>
</div>

<!-- Compact Unified X-Style Thread (Ranked Stacks rail sits permanently on the right via layout) -->
<article class="stacks-gloss-card min-w-0 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4">
	<!-- X-Style Two-Column Top: Circular Avatar Gutter + Author Header & Tool Body -->
	<div class="flex items-start gap-3">
		<div class="shrink-0 pt-0.5">
			{#if data.project.feedSource === 'people' && data.project.submitterName}
				{#if data.project.submitterUsername}
					<a href="/u/{data.project.submitterUsername}" aria-label={data.project.submitterName}>
						<AvatarBadge name={data.project.submitterName} image={data.project.submitterImage} size="lg" />
					</a>
				{:else}
					<AvatarBadge name={data.project.submitterName} image={data.project.submitterImage} size="lg" />
				{/if}
			{:else}
				<span
					title="Stacks AI Feed"
					class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)]"
				>
					AI
				</span>
			{/if}
		</div>

		<div class="min-w-0 flex-1">
			<!-- Author Header + Actions -->
			<div class="flex flex-wrap items-center justify-between gap-2">
				<div class="flex flex-wrap items-baseline gap-1.5 text-sm leading-tight">
					{#if data.project.feedSource === 'people' && data.project.submitterName}
						{#if data.project.submitterUsername}
							<a href="/u/{data.project.submitterUsername}" class="font-bold text-[var(--text-primary)] hover:underline">
								{data.project.submitterName}
							</a>
							<a href="/u/{data.project.submitterUsername}" class="text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)]">
								@{data.project.submitterUsername}
							</a>
						{:else}
							<span class="font-bold text-[var(--text-primary)]">{data.project.submitterName}</span>
						{/if}
					{:else}
						<span class="font-bold text-[var(--text-primary)]">Stacks AI</span>
						<span class="text-xs text-[var(--text-muted)]">
							@{data.project.sourceOrigin !== 'community' ? data.project.sourceOrigin : 'ai'}
						</span>
					{/if}
					<span class="text-xs text-[var(--text-muted)]">&middot; {formatTimestamp(data.project.createdAt)}</span>
				</div>

				<div class="flex flex-wrap items-center gap-1.5">
					{#if directDownload}
						<a
							href={directDownload.url}
							target="_blank"
							rel="noopener noreferrer"
							onclick={() => trackDownload('project', data.project.id)}
							title={directDownload.label}
							class="stacks-shimmer-btn stacks-spring inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-medium text-white hover:opacity-90"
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
							<span>Download</span>
						</a>
					{/if}

					<button
						type="button"
						onclick={() => (installModalOpen = true)}
						class="rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
					>
						Install Guidance
					</button>

					<a
						href={data.project.sourceUrl}
						target="_blank"
						rel="noopener noreferrer"
						class="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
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

			<!-- Compact Tool Body (aligned directly under author name) -->
			<div class="mt-1.5">
				<div class="flex flex-wrap items-baseline gap-2">
					<h1 class="text-lg font-bold tracking-tight text-[var(--text-primary)]">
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
						<span class="rounded border border-amber-500/30 bg-amber-500/15 px-1.5 py-0 text-[10px] font-mono font-semibold text-amber-400">
							DW #{data.project.externalRank}
						</span>
					{/if}

					{#if data.project.license}
						<span class="font-mono text-[11px] text-[var(--text-muted)]">{data.project.license}</span>
					{/if}
				</div>

				<p class="mt-1 text-sm leading-snug text-[var(--text-primary)]">
					{data.project.tagline}
				</p>

				{#if data.project.description && data.project.description !== data.project.tagline}
					<p class="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
						{data.project.description}
					</p>
				{/if}

				<!-- Compact Inline Context: Platforms (icons), Hardware, Tags -->
				<div class="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[var(--text-muted)]">
					{#if data.project.platforms.length > 0}
						<PlatformIcons platforms={data.project.platforms} size="md" />
					{/if}
					{#if data.project.hardwareNotes}
						<span>&middot; {data.project.hardwareNotes}</span>
					{/if}
					{#each data.project.tags as tag}
						<span class="text-[var(--accent)]">#{tag}</span>
					{/each}
				</div>

				{#if data.alternatives.length > 0 || data.forks.length > 0 || data.usedInStacks.length > 0 || data.pairedWith.length > 0}
					<div class="mt-2.5 space-y-1.5 text-[11px]">
						{#if data.alternatives.length > 0 || data.forks.length > 0}
							<div class="flex flex-wrap items-center gap-1.5">
								{#if data.alternatives.length > 0}
									<span class="text-[var(--text-muted)]">Alts:</span>
									{#each data.alternatives as alt}
										<a
											href="/projects/{alt.altSlug}"
											title={alt.reason}
											class="rounded border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 py-0.5 text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
										>
											{alt.altName}
										</a>
									{/each}
								{/if}

								{#if data.forks.length > 0}
									<span class="ml-1 text-[var(--text-muted)]">Forks:</span>
									{#each data.forks as fork}
										{#if fork.otherProject}
											<a
												href="/projects/{fork.otherProject.slug}"
												title={fork.summary}
												class="rounded border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 py-0.5 text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
											>
												{fork.otherProject.name}
											</a>
										{/if}
									{/each}
								{/if}
							</div>
						{/if}

						{#if data.usedInStacks.length > 0}
							<div class="flex flex-wrap items-center gap-1.5">
								<span class="text-[var(--text-muted)]">In Stacks:</span>
								{#each data.usedInStacks as s}
									<a
										href="/stacks/{s.slug}"
										title={s.role}
										class="rounded border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 py-0.5 text-[var(--accent)] hover:border-[var(--accent)]"
									>
										{s.name}
									</a>
								{/each}
							</div>
						{/if}

						{#if data.pairedWith.length > 0}
							<div class="flex flex-wrap items-center gap-1.5">
								<span class="text-[var(--text-muted)]">Paired With:</span>
								{#each data.pairedWith as peer}
									<a
										href="/projects/{peer.slug}"
										title="Used together in {peer.sharedStacks} stack{peer.sharedStacks === 1 ? '' : 's'}"
										class="rounded border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 py-0.5 text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
									>
										{peer.name}
									</a>
								{/each}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	</div>

	<!-- Rich Alternatives & Comparisons Section -->
	<AlternativesPanel
		projectId={data.project.id}
		projectName={data.project.name}
		initialAlternatives={data.alternatives}
		allTools={data.allTools}
		isSignedIn={Boolean(data.user)}
	/>

	<!-- Compact Engagement Strip -->
	<div class="mt-3 flex flex-wrap items-center justify-between gap-2 border-y border-[var(--border-subtle)] py-2">
		<div class="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
			<span class="inline-flex items-center gap-1">
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="h-3.5 w-3.5 text-[var(--text-muted)]"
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

		<div class="flex items-center gap-3">
			{#if data.project.homepageUrl && data.project.homepageUrl !== data.project.sourceUrl}
				<a
					href={data.project.homepageUrl}
					target="_blank"
					rel="noopener noreferrer"
					class="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
				>
					Website -&gt;
				</a>
			{/if}
			<ReportButton
				targetType="project"
				targetId={data.project.id}
				targetLabel={data.project.name}
				isSignedIn={Boolean(data.user)}
			/>
		</div>
	</div>

	<!-- Unified Reply Composer & Compact Comments Thread -->
	<CommentSection
		targetType="project"
		targetId={data.project.id}
		initialComments={data.comments}
		isSignedIn={Boolean(data.user)}
		currentUserName={data.user?.name ?? null}
	/>
</article>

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
				<div class="flex items-center gap-2">
					{#if composeArtifact}
						<button
							type="button"
							onclick={() => {
								trackDownload('project', data.project.id);
								downloadTextFile(`${data.project.slug}-compose.yaml`, composeArtifact);
							}}
							class="rounded-[var(--radius-sm)] bg-[var(--accent)] px-2.5 py-1 text-xs font-medium text-white hover:opacity-90 cursor-pointer"
						>
							Download compose.yaml
						</button>
					{/if}
					{#if directDownload}
						<a
							href={directDownload.url}
							target="_blank"
							rel="noopener noreferrer"
							onclick={() => trackDownload('project', data.project.id)}
							class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
						>
							{directDownload.label} -&gt;
						</a>
					{/if}
					<button
						type="button"
						onclick={() => (installModalOpen = false)}
						class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
					>
						Close
					</button>
				</div>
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
