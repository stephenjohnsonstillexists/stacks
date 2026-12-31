<script lang="ts">
	import '../app.css';
	import { onMount, type Snippet } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import { page } from '$app/state';
	import { authClient } from '$lib/auth-client';
	import AvatarBadge from '$lib/components/AvatarBadge.svelte';
	import ClickSpark from '$lib/components/ClickSpark.svelte';
	import CommandPalette from '$lib/components/CommandPalette.svelte';
	import LeftFilterRail from '$lib/components/LeftFilterRail.svelte';
	import StacksLogo from '$lib/components/StacksLogo.svelte';
	import ThemeStudio from '$lib/components/ThemeStudio.svelte';
	import ToastHost from '$lib/components/ToastHost.svelte';
	import TrendingStacks from '$lib/components/TrendingStacks.svelte';
	import { magnet } from '$lib/motion/magnet';
	import { getPresetById } from '$lib/themes/presets';
	import { themeState } from '$lib/themes/store.svelte';
	import type { LayoutData } from './$types';

	let { data, children }: { data: LayoutData; children: Snippet } = $props();
	let signingOut = $state(false);
	let leftPanelExpanded = $state(false);
	let mobileRankingsOpen = $state(false);
	let paletteOpen = $state(false);

	let activeThemeName = $derived(getPresetById(themeState.look.presetId).name);
	let showPermanentRail = $derived(!page.url.pathname.startsWith('/auth'));

	onMount(() => {
		themeState.init();

		// Smoothly track cursor for the full-page laminated specular sheen
		let rafId = 0;
		const onPointerMove = (e: PointerEvent) => {
			if (rafId) return;
			rafId = requestAnimationFrame(() => {
				document.documentElement.style.setProperty('--px', `${e.clientX}px`);
				document.documentElement.style.setProperty('--py', `${e.clientY}px`);
				rafId = 0;
			});
		};
		window.addEventListener('pointermove', onPointerMove, { passive: true });
		return () => {
			window.removeEventListener('pointermove', onPointerMove);
			if (rafId) cancelAnimationFrame(rafId);
		};
	});

	function handleWindowKeydown(event: KeyboardEvent) {
		if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
			event.preventDefault();
			paletteOpen = !paletteOpen;
			return;
		}
		if (event.key === 'Escape') {
			if (paletteOpen) paletteOpen = false;
			if (themeState.studioOpen) themeState.studioOpen = false;
			if (leftPanelExpanded) leftPanelExpanded = false;
			if (mobileRankingsOpen) mobileRankingsOpen = false;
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

<div class="relative min-h-screen flex flex-col">
	<!-- Hidden SVG refraction filter for Liquid Glass surfaces -->
	<svg width="0" height="0" class="pointer-events-none absolute" aria-hidden="true">
		<defs>
			<filter id="stacks-liquid-refract" x="-5%" y="-5%" width="110%" height="110%">
				<feTurbulence
					type="fractalNoise"
					baseFrequency="0.012 0.018"
					numOctaves="2"
					seed="3"
					result="noise"
				/>
				<feDisplacementMap
					in="SourceGraphic"
					in2="noise"
					scale="2.5"
					xChannelSelector="R"
					yChannelSelector="G"
				/>
			</filter>
		</defs>
	</svg>

	<!-- Global Click Spark canvas (React Bits inspired, restrained) -->
	<ClickSpark />

	<!-- Full-Page Laminated Gloss Layer -->
	<div class="stacks-laminate-overlay" aria-hidden="true"></div>

	<header class="stacks-gloss-header sticky top-0 z-20 border-b border-[var(--border-subtle)]">
		<div class="stacks-header-beam" aria-hidden="true"></div>
		<div class="flex h-13 w-full items-center justify-between px-4 sm:px-6">
			<div class="flex items-center gap-6">
				<a
					href="/"
					{@attach magnet({ strength: 2.5 })}
					class="stacks-spring flex items-center gap-2 font-semibold tracking-tight text-base text-[var(--text-primary)]"
				>
					<span class="text-[var(--accent)]">
						<StacksLogo size={24} />
					</span>
					<span class="stacks-shiny-text font-bold">Stacks</span>
					<span
						class="hidden sm:inline rounded border border-[var(--border-subtle)] px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-muted)]"
					>
						stacksapp.dev
					</span>
				</a>
				<nav class="hidden sm:flex items-center gap-4 text-sm text-[var(--text-secondary)]">
					<a href="/" class="hover:text-[var(--text-primary)]">Discover</a>
					<a href="/alternatives" class="hover:text-[var(--text-primary)]">Alternatives</a>
					<a href="/people" class="hover:text-[var(--text-primary)]">Builders</a>
					<a href="/my-stack" class="hover:text-[var(--text-primary)]">My Stack</a>
				</nav>
			</div>

			<div class="flex items-center gap-1.5 sm:gap-2">
				<button
					type="button"
					{@attach magnet({ strength: 2.5 })}
					onclick={() => (paletteOpen = true)}
					title="What do you want? (Ctrl+K)"
					aria-label="What do you want? (Ctrl+K)"
					class="hidden sm:inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
				>
					<span>What?</span>
					<kbd class="rounded border border-[var(--border-subtle)] bg-[var(--bg-base)] px-1 font-mono text-[10px]">
						Ctrl+K
					</kbd>
				</button>

				{#if showPermanentRail}
					<button
						type="button"
						onclick={() => (mobileRankingsOpen = !mobileRankingsOpen)}
						aria-expanded={mobileRankingsOpen}
						aria-label="Open Ranked Stacks"
						class="inline-flex lg:hidden items-center gap-1 rounded-[var(--radius-sm)] border px-2 py-1 text-xs font-medium transition-colors cursor-pointer {mobileRankingsOpen
							? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
							: 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'}"
					>
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
							class="h-3.5 w-3.5 text-[var(--accent)]"
							aria-hidden="true"
						>
							<path d="M8 21h8" />
							<path d="M12 17v4" />
							<path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
							<path d="M7 6H4v2a3 3 0 0 0 3 3" />
							<path d="M17 6h3v2a3 3 0 0 1-3 3" />
						</svg>
						<span>Ranked</span>
					</button>
				{/if}

				<a
					href="/submit"
					{@attach magnet({ strength: 3 })}
					data-spark
					class="stacks-shimmer-btn hidden sm:inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--accent)] hover:text-white transition-colors"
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
						class="stacks-shimmer-btn rounded-[var(--radius-sm)] bg-[var(--accent)] px-3 py-1 text-xs font-medium text-white hover:opacity-90"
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
		<div class="flex flex-1 flex-col lg:flex-row">
			<!-- Slim Left Panel (expands via vertically centered button on left edge) -->
			<LeftFilterRail
				substacks={data.rail.substacks}
				expanded={leftPanelExpanded}
				onToggle={() => (leftPanelExpanded = !leftPanelExpanded)}
			/>

			<main class="min-w-0 flex-1 px-5 py-5 sm:px-10">
				<div class="mx-auto max-w-[620px]">
					{@render children()}
				</div>
			</main>

			<!-- Desktop Permanent Flush Right Rail across every page (>= lg) -->
			<aside
				class="stacks-gloss-rail hidden w-[280px] shrink-0 border-l border-[var(--border-strong)] bg-[var(--bg-rail)] lg:block"
			>
				<div class="space-y-4 p-4 lg:sticky lg:top-13">
					<TrendingStacks
						initialStacks={data.rail.rankedStacks}
						userSignals={data.rail.userSignals}
						isSignedIn={Boolean(data.user)}
					/>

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
									<AvatarBadge name={lab.name} image={lab.image} size="xs" />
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

		<!-- Mobile Ranked Stacks & Builders Bottom Sheet (< lg) -->
		{#if mobileRankingsOpen}
			<div class="fixed inset-0 z-40 flex items-end justify-center bg-black/55 backdrop-blur-xs lg:hidden">
				<button
					type="button"
					aria-label="Close Ranked Stacks sheet"
					onclick={() => (mobileRankingsOpen = false)}
					class="fixed inset-0 cursor-default"
				></button>

				<div
					role="dialog"
					aria-modal="true"
					aria-label="Ranked Stacks and Builders"
					class="stacks-liquid-glass relative z-10 flex max-h-[82vh] w-full flex-col rounded-t-[var(--radius-md)] border-t border-[var(--border-strong)] shadow-2xl"
				>
					<div class="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-2.5">
						<div class="flex items-center gap-2">
							<span class="h-1 w-8 rounded-full bg-[var(--border-strong)]"></span>
							<span class="text-xs font-semibold text-[var(--text-primary)]">
								Rankings &amp; Builders
							</span>
						</div>
						<button
							type="button"
							onclick={() => (mobileRankingsOpen = false)}
							class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-2.5 py-0.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
						>
							Close
						</button>
					</div>

					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<!-- svelte-ignore a11y_no_static_element_interactions -->
					<div
						onclick={(e) => {
							const target = e.target as HTMLElement | null;
							if (target?.closest('a')) {
								mobileRankingsOpen = false;
							}
						}}
						class="flex-1 space-y-5 overflow-y-auto p-4"
					>
						<TrendingStacks
							initialStacks={data.rail.rankedStacks}
							userSignals={data.rail.userSignals}
							isSignedIn={Boolean(data.user)}
						/>

						<section>
							<div class="flex items-center justify-between gap-2">
								<h2 class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
									Builders
								</h2>
								<a href="/people" class="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]">
									All -&gt;
								</a>
							</div>
							<div class="mt-2 grid grid-cols-2 gap-1.5">
								{#each data.rail.publicLabs as lab}
									<a
										href={lab.username ? `/u/${lab.username}` : '/people'}
										class="flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1.5"
									>
										<AvatarBadge name={lab.name} image={lab.image} size="xs" />
										<div class="min-w-0">
											<p class="truncate text-xs font-medium text-[var(--text-primary)]">{lab.name}</p>
											{#if lab.username}
												<p class="truncate font-mono text-[10px] text-[var(--text-muted)]">@{lab.username}</p>
											{/if}
										</div>
									</a>
								{/each}
							</div>
						</section>
					</div>
				</div>
			</div>
		{/if}
	{:else}
		<main class="mx-auto w-full max-w-[620px] flex-1 px-5 py-6 sm:px-8">
			{@render children()}
		</main>
	{/if}

	<footer class="border-t border-[var(--border-subtle)] py-4 text-xs text-[var(--text-muted)]">
		<div class="flex w-full flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
			<p>
				Stacks is open-source, self-hostable, and free forever. Direct credit to every creator.
			</p>
			<div class="flex items-center gap-4">
				<a href="/mod-log" class="hover:text-[var(--text-primary)]">Mod Log</a>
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

	<CommandPalette
		open={paletteOpen}
		onClose={() => (paletteOpen = false)}
		substacks={data.rail.substacks}
		stacks={data.rail.rankedStacks}
		builders={data.rail.publicLabs}
	/>

	<ToastHost />
</div>
