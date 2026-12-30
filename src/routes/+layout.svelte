<script lang="ts">
	import '../app.css';
	import { onMount, type Snippet } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import { page } from '$app/state';
	import { authClient } from '$lib/auth-client';
	import StacksLogo from '$lib/components/StacksLogo.svelte';
	import ThemeStudio from '$lib/components/ThemeStudio.svelte';
	import { getPresetById } from '$lib/themes/presets';
	import { themeState } from '$lib/themes/store.svelte';
	import type { LayoutData } from './$types';

	let { data, children }: { data: LayoutData; children: Snippet } = $props();
	let signingOut = $state(false);

	let activeThemeName = $derived(getPresetById(themeState.look.presetId).name);

	onMount(() => {
		themeState.init();
	});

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
		class="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-base)]/90 backdrop-blur"
	>
		<div class="flex h-14 w-full items-center justify-between px-4 sm:px-6">
			<div class="flex items-center gap-6">
				<a href="/" class="flex items-center gap-2 font-semibold tracking-tight text-base text-[var(--text-primary)]">
					<span class="text-[var(--accent)]">
						<StacksLogo size={26} />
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

	{#if page.url.pathname === '/'}
		<main class="w-full flex-1">
			{@render children()}
		</main>
	{:else}
		<main class="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
			{@render children()}
		</main>
	{/if}

	<footer class="border-t border-[var(--border-subtle)] py-6 text-xs text-[var(--text-muted)]">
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
