<script lang="ts">
	import AddToStackButton from '$lib/components/AddToStackButton.svelte';
	import AvatarBadge from '$lib/components/AvatarBadge.svelte';
	import PlatformIcons from '$lib/components/PlatformIcons.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let copiedShare = $state(false);

	let profilePlatforms = $derived.by(() => {
		const set = new Set<string>();
		for (const p of data.profile.projects) {
			for (const pl of p.platforms) set.add(pl.toLowerCase());
		}
		return [...set];
	});

	async function copyShareLink() {
		try {
			await navigator.clipboard.writeText(window.location.href);
			copiedShare = true;
			setTimeout(() => (copiedShare = false), 2000);
		} catch {
			// ignore clipboard errors on non-HTTPS LAN origins
		}
	}

	let parsedHardware = $derived.by(() => {
		const raw = data.profile.user.hardwareProfile;
		if (!raw) return null;
		try {
			const obj = JSON.parse(raw) as Record<string, unknown>;
			return Object.entries(obj).map(([k, v]) => ({
				key: k,
				value: Array.isArray(v) ? v.join(', ') : String(v)
			}));
		} catch {
			return [{ key: 'Setup', value: raw }];
		}
	});
</script>

<div class="mb-6 flex items-center gap-2 text-xs text-[var(--text-muted)]">
	<a href="/" class="hover:text-[var(--text-primary)]">Discover</a>
	<span>/</span>
	<a href="/people" class="hover:text-[var(--text-primary)]">Builders</a>
	<span>/</span>
	<span class="text-[var(--text-secondary)]">@{data.profile.user.username}</span>
</div>

<section class="mb-8 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
	<div class="flex flex-wrap items-start justify-between gap-4">
		<div class="flex items-start gap-3.5">
			<AvatarBadge name={data.profile.user.name} image={data.profile.user.image} size="lg" />
			<div>
				<div class="flex flex-wrap items-center gap-2.5">
					<h1 class="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
						{data.profile.user.name}&apos;s Stack
					</h1>
					{#if data.profile.user.username}
						<span class="font-mono text-xs text-[var(--text-muted)]">
							@{data.profile.user.username}
						</span>
					{/if}
					{#if data.isOwner}
						<span class="rounded border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] uppercase text-[var(--text-secondary)]">
							{data.profile.user.stackVisibility}
						</span>
					{/if}
				</div>

				{#if data.profile.user.bio}
					<p class="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
						{data.profile.user.bio}
					</p>
				{/if}
			</div>
		</div>

		<div class="flex flex-wrap items-center gap-1.5">
			<button
				type="button"
				onclick={copyShareLink}
				class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] cursor-pointer"
			>
				{copiedShare ? 'Link Copied!' : 'Share Stack'}
			</button>

			{#if data.isOwner}
				<a
					href="/stacks/new"
					class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
				>
					+ New Stack
				</a>
				<a
					href="/my-stack"
					class="rounded-[var(--radius-sm)] bg-[var(--accent)] px-3 py-1 text-xs font-medium text-white hover:opacity-90"
				>
					Edit My Stack
				</a>
			{/if}
		</div>
	</div>

	{#if profilePlatforms.length > 0}
		<div class="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
			<span class="text-[11px] text-[var(--text-muted)]">Runs on:</span>
			<PlatformIcons platforms={profilePlatforms} size="md" />
			<span class="ml-auto font-mono text-[11px] text-[var(--text-muted)]">
				{data.profile.projects.length} tools &middot; {data.profile.stacks.length} stacks
			</span>
		</div>
	{/if}

	{#if parsedHardware && parsedHardware.length > 0}
		<div class="mt-4 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-4">
			{#each parsedHardware as hw}
				<div class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1 text-xs">
					<span class="text-[var(--text-muted)]">{hw.key}:</span>
					<span class="ml-1 text-[var(--text-secondary)]">{hw.value}</span>
				</div>
			{/each}
		</div>
	{/if}
</section>

<div class="grid grid-cols-1 gap-8 lg:grid-cols-2">
	<section class="space-y-4">
		<h2 class="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
			Purpose-Built Stacks ({data.profile.stacks.length})
		</h2>
		{#if data.profile.stacks.length === 0}
			<div class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-xs text-[var(--text-muted)]">
				No purpose-built Stacks added yet.
			</div>
		{:else}
			{#each data.profile.stacks as item}
				<article class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
					<div class="flex flex-wrap items-start justify-between gap-2">
						<div>
							<div class="flex items-center gap-2">
								<h3 class="text-base font-semibold">
									<a
										href="/stacks/{item.slug}"
										class="text-[var(--text-primary)] hover:text-[var(--accent)]"
									>
										{item.name}
									</a>
								</h3>
								<span class="rounded bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[10px] uppercase text-[var(--text-secondary)]">
									{item.usageStatus}
								</span>
							</div>
							<p class="mt-1 text-xs text-[var(--text-secondary)]">{item.purpose}</p>
						</div>

						{#if !data.isOwner}
							<AddToStackButton
								targetType="stack"
								targetId={item.stackId}
								initialStatus={data.viewerStackMap[`stack:${item.stackId}`] ?? null}
								isSignedIn={Boolean(data.user)}
								compact
							/>
						{/if}
					</div>

					{#if item.notes}
						<p class="mt-3 rounded-[var(--radius-sm)] bg-[var(--bg-base)] p-2.5 text-xs text-[var(--text-secondary)]">
							{item.notes}
						</p>
					{/if}
				</article>
			{/each}
		{/if}
	</section>

	<section class="space-y-4">
		<h2 class="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
			Individual Tools ({data.profile.projects.length})
		</h2>
		{#if data.profile.projects.length === 0}
			<div class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-xs text-[var(--text-muted)]">
				No individual tools added yet.
			</div>
		{:else}
			{#each data.profile.projects as item}
				<article class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
					<div class="flex flex-wrap items-start justify-between gap-2">
						<div>
							<div class="flex items-center gap-2">
								<h3 class="text-base font-semibold">
									<a
										href="/projects/{item.slug}"
										class="text-[var(--text-primary)] hover:text-[var(--accent)]"
									>
										{item.name}
									</a>
								</h3>
								<span class="rounded bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[10px] uppercase text-[var(--text-secondary)]">
									{item.usageStatus}
								</span>
							</div>
							<p class="mt-1 text-xs text-[var(--text-secondary)]">{item.tagline}</p>
						</div>

						{#if !data.isOwner}
							<AddToStackButton
								targetType="project"
								targetId={item.projectId}
								initialStatus={data.viewerStackMap[`project:${item.projectId}`] ?? null}
								isSignedIn={Boolean(data.user)}
								compact
							/>
						{/if}
					</div>

					{#if item.notes}
						<p class="mt-3 rounded-[var(--radius-sm)] bg-[var(--bg-base)] p-2.5 text-xs text-[var(--text-secondary)]">
							{item.notes}
						</p>
					{/if}
				</article>
			{/each}
		{/if}
	</section>
</div>
