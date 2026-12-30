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
	<span>Stacks</span>
	<span>/</span>
	<span class="text-[var(--text-secondary)]">{data.stack.name}</span>
</div>

<div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
	<div class="space-y-6 lg:col-span-2">
		<section class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
			<div class="flex items-stretch gap-5">
				<div class="min-w-0 flex-1">
					<div class="flex flex-wrap items-center gap-2">
						<h1 class="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
							{data.stack.name}
						</h1>
						<span class="rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-medium uppercase text-indigo-300">
							{data.stack.tier} Stack
						</span>
						{#if data.substack}
							<a
								href="/?substack={data.substack.slug}"
								class="rounded border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
							>
								{data.substack.name}
							</a>
						{/if}
					</div>

					<p class="mt-2 text-sm text-[var(--text-secondary)]">{data.stack.purpose}</p>
					<p class="mt-3 text-sm leading-relaxed text-[var(--text-primary)]">
						{data.stack.description}
					</p>

					<div class="mt-5 flex flex-wrap items-center justify-end gap-4 border-t border-[var(--border-subtle)] pt-4">
						<AddToStackButton
							targetType="stack"
							targetId={data.stack.id}
							initialStatus={data.myStackStatus}
							isSignedIn={Boolean(data.user)}
						/>
					</div>
				</div>

				<div class="flex shrink-0 items-center border-l border-[var(--border-subtle)] pl-4">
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
					/>
				</div>
			</div>
		</section>

		<section class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
			<h2 class="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				Components ({data.components.length})
			</h2>
			<div class="space-y-3">
				{#each data.components as comp}
					<div class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
						<div class="flex flex-wrap items-start justify-between gap-2">
							<div>
								<span class="rounded bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-indigo-300">
									{comp.role}
								</span>
								<h3 class="mt-2 text-base font-semibold">
									<a
										href="/projects/{comp.projectSlug}"
										class="text-[var(--text-primary)] hover:text-[var(--accent)]"
									>
										{comp.projectName}
									</a>
								</h3>
								<p class="mt-1 text-xs text-[var(--text-secondary)]">{comp.projectTagline}</p>
							</div>

							<a
								href={comp.projectSourceUrl}
								target="_blank"
								rel="noopener noreferrer"
								class="shrink-0 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs text-[var(--text-primary)] hover:border-[var(--accent)]"
							>
								Source -&gt;
							</a>
						</div>
						{#if comp.notes}
							<p class="mt-2.5 text-xs text-[var(--text-muted)]">
								Stack note: <span class="text-[var(--text-secondary)]">{comp.notes}</span>
							</p>
						{/if}
					</div>
				{/each}
			</div>
		</section>

		<section class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
			<h2 class="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				Auditable Deployment Artifacts
			</h2>
			<InstallTabs
				recommended={data.stack.installCompose}
				manual={data.stack.installGuide}
			/>
		</section>

		<section class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
			<CommentSection
				targetType="stack"
				targetId={data.stack.id}
				initialComments={data.comments}
				isSignedIn={Boolean(data.user)}
			/>
		</section>
	</div>

	<aside class="space-y-6">
		<section class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
			<h2 class="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				Adoption &amp; Hardware
			</h2>
			<p class="mt-3 text-sm font-medium text-[var(--text-primary)]">
				Used in {data.stack.usedInLabsCount} public Stack{data.stack.usedInLabsCount === 1 ? '' : 's'}
			</p>
			{#if data.stack.hardwareNotes}
				<p class="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
					{data.stack.hardwareNotes}
				</p>
			{/if}
		</section>
	</aside>
</div>
