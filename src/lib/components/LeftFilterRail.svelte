<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import PlatformIcons from '$lib/components/PlatformIcons.svelte';
	import { HARDWARE_PROFILES, OS_PLATFORMS } from '$lib/platforms';

	interface SubstackItem {
		id: string;
		slug: string;
		name: string;
	}

	interface Props {
		substacks: SubstackItem[];
		open: boolean;
		onClose: () => void;
	}

	let { substacks, open, onClose }: Props = $props();

	let activePlatform = $derived(page.url.searchParams.get('platform')?.toLowerCase() ?? '');
	let activeHardware = $derived(page.url.searchParams.get('hw')?.toLowerCase() ?? '');
	let activeSubstack = $derived(page.url.searchParams.get('substack') ?? '');

	function buildFilterUrl(overrides: {
		platform?: string;
		hw?: string;
		substack?: string;
	}): string {
		const qs = new URLSearchParams();
		const feed = page.url.searchParams.get('feed');
		const sort = page.url.searchParams.get('sort');
		const nextPlatform = overrides.platform !== undefined ? overrides.platform : activePlatform;
		const nextHw = overrides.hw !== undefined ? overrides.hw : activeHardware;
		const nextSub = overrides.substack !== undefined ? overrides.substack : activeSubstack;

		if (feed && feed !== 'hybrid') qs.set('feed', feed);
		if (sort && sort !== 'rising') qs.set('sort', sort);
		if (nextPlatform) qs.set('platform', nextPlatform);
		if (nextHw) qs.set('hw', nextHw);
		if (nextSub) qs.set('substack', nextSub);

		const str = qs.toString();
		return str ? `/?${str}` : '/';
	}

	function togglePlatform(id: string) {
		const next = activePlatform === id ? '' : id;
		goto(buildFilterUrl({ platform: next }));
	}

	function selectHardware(id: string) {
		goto(buildFilterUrl({ hw: id }));
	}

	let hasAnyFilter = $derived(Boolean(activePlatform || activeHardware || activeSubstack));
</script>

{#if open}
	<div class="fixed inset-0 z-40 flex items-stretch justify-start bg-black/50 backdrop-blur-xs">
		<button
			type="button"
			aria-label="Close Categories and Platforms menu"
			onclick={onClose}
			class="fixed inset-0 cursor-default"
		></button>

		<div
			role="dialog"
			aria-modal="true"
			aria-label="Platforms, Hardware, and Categories"
			class="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-[var(--border-strong)] bg-[var(--bg-rail)] shadow-2xl"
		>
			<!-- Drawer Header -->
			<div class="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-3">
				<span class="text-xs font-semibold tracking-tight text-[var(--text-primary)]">
					Browse &amp; Filter
				</span>
				<div class="flex items-center gap-2">
					{#if hasAnyFilter}
						<a
							href="/"
							onclick={onClose}
							class="text-[11px] text-[var(--accent)] hover:underline"
						>
							Reset all
						</a>
					{/if}
					<button
						type="button"
						onclick={onClose}
						aria-label="Close menu"
						class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-2 py-0.5 text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
					>
						&times;
					</button>
				</div>
			</div>

			<!-- Scrollable Drawer Body -->
			<div class="flex-1 space-y-4 overflow-y-auto p-4">
				<!-- 1. Prominent OS & Platform Icons -->
				<section>
					<h2 class="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
						Operating Systems &amp; Platforms
					</h2>
					<div class="mt-2.5 grid grid-cols-4 gap-2">
						{#each OS_PLATFORMS as os}
							<button
								type="button"
								onclick={() => togglePlatform(os.id)}
								title={os.label}
								aria-label="Filter by {os.label}"
								aria-pressed={activePlatform === os.id}
								class="flex flex-col items-center justify-center gap-1 rounded-[var(--radius-sm)] py-2 transition-all cursor-pointer {activePlatform === os.id
									? 'bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]'
									: 'hover:bg-[var(--bg-surface)]'}"
							>
								<PlatformIcons platforms={[os.id]} size="lg" />
								<span class="text-[10px] text-[var(--text-muted)]">{os.label}</span>
							</button>
						{/each}
					</div>
				</section>

				<!-- 2. Hardware Selector -->
				<section class="border-t border-[var(--border-subtle)] pt-3.5">
					<label
						for="drawer-hw-select"
						class="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
					>
						My Hardware
					</label>
					<select
						id="drawer-hw-select"
						value={activeHardware}
						onchange={(e) => selectHardware(e.currentTarget.value)}
						class="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none cursor-pointer"
					>
						<option value="">All Devices &amp; GPUs</option>
						{#each HARDWARE_PROFILES as hw}
							<option value={hw.id}>{hw.label}</option>
						{/each}
					</select>
				</section>

				<!-- 3. Categories List -->
				<section class="border-t border-[var(--border-subtle)] pt-3.5">
					<h2 class="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
						Categories
					</h2>
					<nav aria-label="Software categories" class="mt-1.5 space-y-0.5">
						<a
							href={buildFilterUrl({ substack: '' })}
							onclick={onClose}
							class="flex items-center justify-between rounded-[var(--radius-sm)] px-2.5 py-1.5 text-xs transition-colors {!activeSubstack
								? 'bg-[var(--accent-soft)] font-semibold text-[var(--text-primary)]'
								: 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'}"
						>
							<span>All Categories</span>
						</a>
						{#each substacks as sub}
							<a
								href={buildFilterUrl({ substack: sub.slug })}
								onclick={onClose}
								class="flex items-center justify-between rounded-[var(--radius-sm)] px-2.5 py-1.5 text-xs transition-colors {activeSubstack === sub.slug
									? 'bg-[var(--accent-soft)] font-semibold text-[var(--text-primary)]'
									: 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'}"
							>
								<span class="truncate">{sub.name}</span>
							</a>
						{/each}
					</nav>
				</section>
			</div>
		</div>
	</div>
{/if}
