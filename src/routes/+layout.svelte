<script lang="ts">
	import '../app.css';
	import type { Snippet } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import { authClient } from '$lib/auth-client';
	import type { LayoutData } from './$types';

	let { data, children }: { data: LayoutData; children: Snippet } = $props();
	let pureBlack = $state(false);
	let signingOut = $state(false);

	function toggleBlack() {
		pureBlack = !pureBlack;
		document.documentElement.setAttribute('data-theme', pureBlack ? 'black' : 'dark');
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

<div class="min-h-screen flex flex-col">
	<header
		class="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-base)]/90 backdrop-blur"
	>
		<div class="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
			<div class="flex items-center gap-6">
				<a href="/" class="flex items-center gap-2 font-semibold tracking-tight text-base">
					<span
						class="inline-flex h-6 w-6 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--accent)] text-xs font-bold text-white"
					>
						S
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
					<a href="/#stacks" class="hover:text-[var(--text-primary)]">Stacks</a>
					<a href="/#my-stack" class="hover:text-[var(--text-primary)]">My Stack</a>
				</nav>
			</div>

			<div class="flex items-center gap-2">
				<button
					type="button"
					onclick={toggleBlack}
					class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
				>
					{pureBlack ? 'True Dark' : 'Pure Black'}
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
						class="rounded-[var(--radius-sm)] bg-[var(--accent)] px-3 py-1 text-xs font-medium text-white hover:bg-indigo-500"
					>
						Sign In
					</a>
				{/if}
			</div>
		</div>
	</header>

	<main class="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
		{@render children()}
	</main>

	<footer class="border-t border-[var(--border-subtle)] py-6 text-xs text-[var(--text-muted)]">
		<div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4">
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
