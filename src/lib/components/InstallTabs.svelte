<script lang="ts">
	import { toast } from '$lib/toast.svelte';

	interface InstallMode {
		key: 'easy' | 'recommended' | 'secure' | 'manual';
		label: string;
		hint: string;
		content: string;
	}

	interface Props {
		easy?: string | null;
		recommended?: string | null;
		secure?: string | null;
		manual?: string | null;
	}

	let { easy, recommended, secure, manual }: Props = $props();

	let modes = $derived.by(() => {
		const list: InstallMode[] = [];
		if (recommended) {
			list.push({
				key: 'recommended',
				label: 'Recommended',
				hint: 'Balanced production-ready setup with explicit volumes and pinned tags.',
				content: recommended
			});
		}
		if (easy) {
			list.push({
				key: 'easy',
				label: 'Easy',
				hint: 'Fastest way to spin up and test locally.',
				content: easy
			});
		}
		if (secure) {
			list.push({
				key: 'secure',
				label: 'Secure / Minimal',
				hint: 'Least-privilege container hardening and local-only binding.',
				content: secure
			});
		}
		if (manual) {
			list.push({
				key: 'manual',
				label: 'Manual',
				hint: 'Explicit upstream steps (no fake one-click wrapper).',
				content: manual
			});
		}
		return list;
	});

	let selectedKey = $state<InstallMode['key'] | null>(null);
	let copied = $state(false);

	let activeMode = $derived(
		modes.find((m) => m.key === selectedKey) ?? modes[0] ?? null
	);

	async function copySnippet() {
		if (!activeMode) return;
		try {
			await navigator.clipboard.writeText(activeMode.content);
			copied = true;
			toast.show(`Copied ${activeMode.label} install snippet`);
			setTimeout(() => {
				copied = false;
			}, 1800);
		} catch {
			copied = false;
		}
	}
</script>

{#if modes.length === 0}
	<p class="text-xs text-[var(--text-muted)]">
		No install snippet added yet. Check the upstream Original Source link for official instructions.
	</p>
{:else if activeMode}
	<div class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-base)]">
		<div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3 py-2">
			<div class="flex flex-wrap items-center gap-1 text-xs" role="tablist" aria-label="Install modes">
				{#each modes as mode}
					<button
						type="button"
						role="tab"
						aria-selected={activeMode.key === mode.key}
						onclick={() => (selectedKey = mode.key)}
						class="rounded-[var(--radius-sm)] px-2.5 py-1 font-medium transition-colors cursor-pointer {activeMode.key === mode.key
							? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
							: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
					>
						{mode.label}
					</button>
				{/each}
			</div>

			<button
				type="button"
				onclick={copySnippet}
				class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
			>
				{copied ? 'Copied' : 'Copy'}
			</button>
		</div>

		<div class="p-3">
			<p class="mb-2 text-[11px] text-[var(--text-muted)]">{activeMode.hint}</p>
			<pre
				class="overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-surface)] p-3 font-mono text-xs leading-relaxed text-[var(--text-primary)]"
			><code>{activeMode.content}</code></pre>
		</div>
	</div>
{/if}
