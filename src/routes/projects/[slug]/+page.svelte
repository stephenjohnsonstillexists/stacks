<script lang="ts">
	import AddToStackButton from '$lib/components/AddToStackButton.svelte';
	import CommentSection from '$lib/components/CommentSection.svelte';
	import InstallTabs from '$lib/components/InstallTabs.svelte';
	import SignalBar from '$lib/components/SignalBar.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<div class="mb-6 flex items-center gap-2 text-xs text-[var(--text-muted)]">
	<a href="/" class="hover:text-[var(--text-primary)]">Discover</a>
	<span>/</span>
	<a href="/?substack={data.project.substackSlug}" class="hover:text-[var(--text-primary)]">
		{data.project.substackName}
	</a>
	<span>/</span>
	<span class="text-[var(--text-secondary)]">{data.project.name}</span>
</div>

<div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
	<div class="space-y-6 lg:col-span-2">
		<section class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
			<div class="flex items-stretch gap-5">
				<div class="min-w-0 flex-1">
					<div class="flex flex-wrap items-start justify-between gap-4">
						<div>
							<div class="flex flex-wrap items-center gap-2">
								<h1 class="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
									{data.project.name}
								</h1>
								<span
									class="rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide {data.project.feedSource === 'ai'
										? 'bg-indigo-500/15 text-indigo-300'
										: 'bg-emerald-500/15 text-emerald-300'}"
								>
									{data.project.feedSource === 'ai' ? 'AI Feed' : 'People Feed'}
								</span>
								{#if data.project.license}
									<span class="rounded border border-[var(--border-subtle)] px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-muted)]">
										{data.project.license}
									</span>
								{/if}
							</div>
							<p class="mt-2 text-sm text-[var(--text-secondary)]">{data.project.tagline}</p>
						</div>

						<div class="flex flex-wrap items-center gap-2">
							<a
								href={data.project.sourceUrl}
								target="_blank"
								rel="noopener noreferrer"
								class="rounded-[var(--radius-sm)] bg-[var(--accent)] px-3.5 py-1.5 text-xs font-medium text-white hover:opacity-90"
							>
								Original Source -&gt;
							</a>
							{#if data.project.homepageUrl && data.project.homepageUrl !== data.project.sourceUrl}
								<a
									href={data.project.homepageUrl}
									target="_blank"
									rel="noopener noreferrer"
									class="rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
								>
									Website
								</a>
							{/if}
						</div>
					</div>

					<div class="mt-4 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
						<span>
							Created by
							<a
								href={data.project.creatorUrl}
								target="_blank"
								rel="noopener noreferrer"
								class="text-[var(--text-secondary)] underline decoration-[var(--border-strong)] hover:text-[var(--text-primary)]"
							>
								{data.project.creatorName}
							</a>
						</span>
						{#each data.project.tags as tag}
							<span class="rounded bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]">
								#{tag}
							</span>
						{/each}
					</div>

					<p class="mt-4 text-sm leading-relaxed text-[var(--text-primary)]">
						{data.project.description}
					</p>

					<div class="mt-5 flex flex-wrap items-center justify-end gap-4 border-t border-[var(--border-subtle)] pt-4">
						<AddToStackButton
							targetType="project"
							targetId={data.project.id}
							initialStatus={data.myStackStatus}
							isSignedIn={Boolean(data.user)}
						/>
					</div>
				</div>

				<div class="flex shrink-0 items-center border-l border-[var(--border-subtle)] pl-4">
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
					/>
				</div>
			</div>
		</section>

		<section class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
			<div class="mb-3 flex flex-wrap items-center justify-between gap-2">
				<h2 class="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
					Auditable Install Guidance
				</h2>
				<span class="text-[11px] text-[var(--text-muted)]">
					Transparent commands and Compose files. Always review before running.
				</span>
			</div>
			<InstallTabs
				easy={data.project.installEasy}
				recommended={data.project.installRecommended}
				secure={data.project.installSecure}
				manual={data.project.installManual}
			/>
		</section>

		<section class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
			<CommentSection
				targetType="project"
				targetId={data.project.id}
				initialComments={data.comments}
				isSignedIn={Boolean(data.user)}
			/>
		</section>
	</div>

	<aside class="space-y-6">
		<section class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
			<h2 class="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				Hardware &amp; Platforms
			</h2>
			{#if data.project.platforms.length > 0}
				<div class="mt-3 flex flex-wrap gap-1.5">
					{#each data.project.platforms as platform}
						<span class="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] font-mono text-[var(--text-secondary)]">
							{platform}
						</span>
					{/each}
				</div>
			{/if}
			{#if data.project.hardwareNotes}
				<p class="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
					{data.project.hardwareNotes}
				</p>
			{/if}
		</section>

		<section class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
			<h2 class="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				Alternatives ({data.alternatives.length})
			</h2>
			{#if data.alternatives.length === 0}
				<p class="mt-3 text-xs text-[var(--text-muted)]">No alternatives linked yet.</p>
			{:else}
				<div class="mt-3 space-y-3">
					{#each data.alternatives as alt}
						<a
							href="/projects/{alt.altSlug}"
							class="block rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3 hover:border-[var(--border-strong)]"
						>
							<div class="flex items-center justify-between gap-2">
								<span class="text-sm font-medium text-[var(--text-primary)]">{alt.altName}</span>
								{#if alt.altLicense}
									<span class="text-[10px] font-mono text-[var(--text-muted)]">{alt.altLicense}</span>
								{/if}
							</div>
							<p class="mt-1 text-xs text-[var(--text-secondary)]">{alt.reason}</p>
						</a>
					{/each}
				</div>
			{/if}
		</section>

		{#if data.forks.length > 0}
			<section class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
				<h2 class="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
					Fork Lineage ({data.forks.length})
				</h2>
				<div class="mt-3 space-y-3">
					{#each data.forks as fork}
						{#if fork.otherProject}
							<a
								href="/projects/{fork.otherProject.slug}"
								class="block rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3 hover:border-[var(--border-strong)]"
							>
								<div class="flex items-center justify-between gap-2">
									<span class="text-sm font-medium text-[var(--text-primary)]">
										{fork.otherProject.name}
									</span>
									<span class="rounded bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[10px] uppercase text-[var(--text-secondary)]">
										{fork.direction === 'upstream' ? 'Upstream' : fork.forkType.replace('_', ' ')}
									</span>
								</div>
								<p class="mt-1 text-xs text-[var(--text-secondary)]">{fork.summary}</p>
							</a>
						{/if}
					{/each}
				</div>
			</section>
		{/if}

		{#if data.usedInStacks.length > 0}
			<section class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
				<h2 class="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
					Used In Purpose-Built Stacks
				</h2>
				<div class="mt-3 space-y-2.5">
					{#each data.usedInStacks as s}
						<a
							href="/stacks/{s.slug}"
							class="block rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3 hover:border-[var(--border-strong)]"
						>
							<div class="flex items-center justify-between gap-2">
								<span class="text-sm font-medium text-[var(--text-primary)]">{s.name}</span>
								<span class="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] uppercase text-indigo-300">
									{s.tier}
								</span>
							</div>
							<p class="mt-1 text-xs text-[var(--text-muted)]">Role: {s.role}</p>
						</a>
					{/each}
				</div>
			</section>
		{/if}
	</aside>
</div>
