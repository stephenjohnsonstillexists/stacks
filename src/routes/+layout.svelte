<script lang="ts">
	import '../app.css';
	import { onMount, type Snippet } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import { page } from '$app/state';
	import { authClient } from '$lib/auth-client';
	import AvatarBadge from '$lib/components/AvatarBadge.svelte';
	import StacksLogo from '$lib/components/StacksLogo.svelte';
	import ThemeStudio from '$lib/components/ThemeStudio.svelte';
	import TrendingStacks from '$lib/components/TrendingStacks.svelte';
	import { getPresetById } from '$lib/themes/presets';
	import { themeState } from '$lib/themes/store.svelte';
	import type { LayoutData } from './$types';

	let { data, children }: { data: LayoutData; children: Snippet } = $props();
	let signingOut = $state(false);

	let activeThemeName = $derived(getPresetById(themeState.look.presetId).name);
	let showPermanentRail = $derived(!page.url.pathname.startsWith('/auth'));

	onMount(() => {
		themeState.init();
	});

	function timeAgo(value: Date | string): string {
		const date = typeof value === 'string' ? new Date(value) : value;
		const diffMins = Math.max(1, Math.floor((Date.now() - date.getTime()) / 60000));
		if (diffMins < 60) return `${diffMins}m`;
		const diffHours = Math.floor(diffMins / 60);
		if (diffHours < 24) return `${diffHours}h`;
		const diffDays = Math.floor(diffHours / 24);
		return `${diffDays}d`;
	}

	function handleWindowKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && themeState.studioOpen) {
			themeState.studioOpen = false;
		}
	}

	async function handleSignOut() {
		signingOut = true;
		try {
			await authClient.signOut();
			await invalidateAll();
		} finally {
			signingOut = false;
		}
	}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<div class="min-h-screen flex flex-col">
	<header
		class="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-base)]/95 backdrop-blur"
	>
		<div class="flex h-13 w-full items-center justify-between px-4 sm:px-6">
			<div class="flex items-center gap-6">
				<a
					href="/"
					class="flex items-center gap-2 font-semibold tracking-tight text-base text-[var(--text-primary)]"
				>
					<span class="text-[var(--accent)]">
						<StacksLogo size={24} />
					</span>
					<span>Stacks</span>
					<span
						class="rounded border border-[var(--border-subtle)] px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-muted)]"
					>
						stacksapp.dev
					</span>
				</a>
				<nav class="hidden sm:flex items-center gap-4 text-sm text-[var(--text-secondary)]">
					<a href="/" class="hover:text-[var(--text-primary)]">Discover</a>
					<a href="/people" class="hover:text-[var(--text-primary)]">People</a>
					<a href="/my-stack" class="hover:text-[var(--text-primary)]">My Stack</a>
				</nav>
			</div>

			<div class="flex items-center gap-2">
				<a
					href="/submit"
					class="hidden sm:inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--accent)] hover:text-white transition-colors"
				>
					+ Drop Find
				</a>

				<button
					type="button"
					onclick={() => (themeState.studioOpen = !themeState.studioOpen)}
					class="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
				>
					<span class="h-2.5 w-2.5 rounded-full bg-[var(--accent)]"></span>
					<span class="hidden sm:inline">{activeThemeName}</span>
					<span class="sm:hidden">Theme</span>
				</button>

				{#if data.user}
					<span
						class="hidden sm:inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-secondary)]"
					>
						{data.user.username ? `@${data.user.username}` : data.user.name}
					</span>
					<button
						type="button"
						disabled={signingOut}
						onclick={handleSignOut}
						class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
					>
						{signingOut ? 'Signing out...' : 'Sign Out'}
					</button>
				{:else}
					<a
						href="/auth"
						class="rounded-[var(--radius-sm)] bg-[var(--accent)] px-3 py-1 text-xs font-medium text-white hover:opacity-90"
					>
						Sign In
					</a>
				{/if}
			</div>
		</div>
	</header>

	{#if themeState.studioOpen}
		<div class="fixed inset-0 z-40 flex items-start justify-end p-4 pt-16 bg-black/45 backdrop-blur-xs">
			<button
				type="button"
				aria-label="Close Theme Menu backdrop"
				onclick={() => (themeState.studioOpen = false)}
				class="fixed inset-0 cursor-default"
			></button>
			<div
				role="dialog"
				aria-modal="true"
				aria-label="Theme Menu"
				class="relative z-10 w-full max-w-xs overflow-y-auto max-h-[85vh] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-2xl"
			>
				<ThemeStudio onClose={() => (themeState.studioOpen = false)} />
			</div>
		</div>
	{/if}

	{#if showPermanentRail}
		<div class="grid flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px]">
			<main class="min-w-0 px-4 py-4 sm:px-6">
				<div class="mx-auto max-w-4xl">
					{@render children()}
				</div>
			</main>

			<!-- Permanent Flush Right Rail across every page -->
			<aside
				class="border-t border-[var(--border-strong)] bg-[var(--bg-rail)] lg:border-t-0 lg:border-l lg:border-[var(--border-strong)]"
			>
				<div class="space-y-4 p-4 lg:sticky lg:top-13">
					<TrendingStacks
						initialStacks={data.rail.rankedStacks}
						userSignals={data.rail.userSignals}
						isSignedIn={Boolean(data.user)}
					/>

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

						<div class="mt-2 space-y-1.5">
							{#each data.rail.latestTakes as take}
								<a
									href="/projects/{take.projectSlug}"
									class="block rounded-[var(--radius-sm)] px-2 py-1 -mx-2 transition-colors hover:bg-[var(--bg-surface)]"
								>
									<div class="flex items-center justify-between gap-2 text-[10px]">
										<span class="truncate font-medium text-[var(--text-primary)]">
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

					<section id="my-stack">
						<div class="flex items-center justify-between gap-2">
							<h2 class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
								Builders
							</h2>
							<a href="/people" class="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]">
								All -&gt;
							</a>
						</div>
						<div class="mt-2 space-y-1">
							{#each data.rail.publicLabs as lab}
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
	{:else}
		<main class="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6">
			{@render children()}
		</main>
	{/if}

	<footer class="border-t border-[var(--border-subtle)] py-4 text-xs text-[var(--text-muted)]">
		<div class="flex w-full flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
			<p>
				Stacks is open-source, self-hostable, and free forever. Direct credit to every creator.
			</p>
			<div class="flex items-center gap-4">
				<a
					href="https://github.com/stephenjohnsonstillexists/stacks"
					target="_blank"
					rel="noopener noreferrer"
					class="hover:text-[var(--text-primary)]"
				>
					GitHub
				</a>
				<a href="#support" class="hover:text-[var(--text-primary)]">Support Stacks</a>
			</div>
		</div>
	</footer>
</div>
