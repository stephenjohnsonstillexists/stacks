<script lang="ts">
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import PlatformIcons from '$lib/components/PlatformIcons.svelte';
	import { HARDWARE_PROFILES, OS_PLATFORMS } from '$lib/platforms';
	import { toast } from '$lib/toast.svelte';

	const DEVICE_STORAGE_KEY = 'stacks:my-device:v1';

	interface SubstackItem {
		id: string;
		slug: string;
		name: string;
	}

	interface Props {
		substacks: SubstackItem[];
		expanded: boolean;
		onToggle: () => void;
	}

	let { substacks, expanded, onToggle }: Props = $props();

	let activePlatform = $derived(page.url.searchParams.get('platform')?.toLowerCase() ?? '');
	let activeHardware = $derived(page.url.searchParams.get('hw')?.toLowerCase() ?? '');
	let activeSubstack = $derived(page.url.searchParams.get('substack') ?? '');

	let savedDevice = $state<{ platform: string; hw: string } | null>(null);

	onMount(() => {
		if (!browser) return;
		try {
			const raw = localStorage.getItem(DEVICE_STORAGE_KEY);
			if (raw) {
				const parsed = JSON.parse(raw) as { platform?: string; hw?: string };
				if (parsed.platform || parsed.hw) {
					savedDevice = { platform: parsed.platform ?? '', hw: parsed.hw ?? '' };
				}
			}
		} catch {
			// ignore storage errors
		}
	});

	function saveCurrentAsMyDevice() {
		if (!browser || (!activePlatform && !activeHardware)) return;
		const next = { platform: activePlatform, hw: activeHardware };
		localStorage.setItem(DEVICE_STORAGE_KEY, JSON.stringify(next));
		savedDevice = next;
		toast.show('Saved as My Device filter');
	}

	function applyMyDevice() {
		if (!savedDevice) return;
		goto(buildFilterUrl({ platform: savedDevice.platform, hw: savedDevice.hw }));
	}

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

<!-- Mobile: Slim top OS bar + centered/inline expand button (< lg) -->
<div class="stacks-gloss-rail border-b border-[var(--border-strong)] bg-[var(--bg-rail)] px-3 py-2 lg:hidden">
	<div class="flex items-center justify-between gap-2">
		<div class="flex items-center gap-1.5 overflow-x-auto py-0.5">
			{#each OS_PLATFORMS as os}
				<button
					type="button"
					onclick={() => togglePlatform(os.id)}
					title={os.label}
					aria-label="Filter by {os.label}"
					aria-pressed={activePlatform === os.id}
					class="stacks-spring inline-flex shrink-0 items-center justify-center rounded-[var(--radius-sm)] p-1 transition-all cursor-pointer {activePlatform === os.id
						? 'bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]'
						: 'hover:bg-[var(--bg-surface)]'}"
				>
					<PlatformIcons platforms={[os.id]} size="md" />
				</button>
			{/each}
		</div>

		<button
			type="button"
			onclick={onToggle}
			aria-expanded={expanded}
			aria-label={expanded ? 'Collapse filters' : 'Expand filters'}
			class="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
		>
			<span>{expanded ? 'Less' : 'More'}</span>
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				class="h-3 w-3 transition-transform {expanded ? 'rotate-180' : ''}"
				aria-hidden="true"
			>
				<polyline points="6 9 12 15 18 9" />
			</svg>
		</button>
	</div>

	{#if expanded}
		<div class="mt-2.5 space-y-3 border-t border-[var(--border-subtle)] pt-2.5">
			<div>
				<label
					for="mobile-hw-select"
					class="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
				>
					My Hardware
				</label>
				<select
					id="mobile-hw-select"
					value={activeHardware}
					onchange={(e) => selectHardware(e.currentTarget.value)}
					class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
				>
					<option value="">All Devices &amp; GPUs</option>
					{#each HARDWARE_PROFILES as hw}
						<option value={hw.id}>{hw.label}</option>
					{/each}
				</select>
			</div>

			<div>
				<div class="flex items-center justify-between">
					<p class="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
						Categories
					</p>
					{#if hasAnyFilter}
						<a href="/" class="text-[10px] text-[var(--accent)] hover:underline">Reset</a>
					{/if}
				</div>
				<div class="mt-1.5 flex flex-wrap gap-1.5">
					<a
						href={buildFilterUrl({ substack: '' })}
						class="rounded-[var(--radius-sm)] px-2 py-0.5 text-[11px] {!activeSubstack
							? 'bg-[var(--accent-soft)] font-semibold text-[var(--text-primary)] ring-1 ring-[var(--accent)]'
							: 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'}"
					>
						All
					</a>
					{#each substacks as sub}
						<a
							href={buildFilterUrl({ substack: sub.slug })}
							class="rounded-[var(--radius-sm)] px-2 py-0.5 text-[11px] {activeSubstack === sub.slug
								? 'bg-[var(--accent-soft)] font-semibold text-[var(--text-primary)] ring-1 ring-[var(--accent)]'
								: 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'}"
						>
							{sub.name}
						</a>
					{/each}
				</div>
			</div>
		</div>
	{/if}
</div>

<!-- Desktop: Slim Left Panel (Default) with Vertically Centered Expand/Collapse Button (>= lg) -->
<aside
	aria-label="Platforms, Hardware, and Categories"
	class="stacks-gloss-rail relative hidden shrink-0 border-r border-[var(--border-strong)] bg-[var(--bg-rail)] transition-[width] duration-200 lg:block {expanded
		? 'w-60'
		: 'w-14'}"
>
	<div class="sticky top-13 flex h-[calc(100vh-3.25rem)] flex-col">
		<!-- Vertically Centered Expand / Collapse Button on the Left Panel Edge -->
		<button
			type="button"
			onclick={onToggle}
			aria-expanded={expanded}
			aria-label={expanded ? 'Collapse left panel' : 'Expand platforms, hardware, and categories panel'}
			title={expanded ? 'Collapse panel' : 'Expand hardware & categories'}
			class="absolute top-1/2 -right-3 z-30 flex h-11 w-6 -translate-y-1/2 items-center justify-center rounded-r-full border border-l-0 border-[var(--border-strong)] bg-[var(--bg-rail)] text-[var(--text-secondary)] shadow-md transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)] cursor-pointer"
		>
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2.2"
				stroke-linecap="round"
				stroke-linejoin="round"
				class="h-3.5 w-3.5 transition-transform duration-200 {expanded ? 'rotate-180' : ''}"
				aria-hidden="true"
			>
				<polyline points="9 18 15 12 9 6" />
			</svg>
		</button>

		{#if !expanded}
			<!-- Slim Collapsed Strip: Prominent Vertical OS Icons -->
			<div class="flex flex-1 flex-col items-center gap-2 overflow-y-auto py-3.5">
				{#each OS_PLATFORMS as os}
					<button
						type="button"
						onclick={() => togglePlatform(os.id)}
						title={os.label}
						aria-label="Filter by {os.label}"
						aria-pressed={activePlatform === os.id}
						class="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] transition-all cursor-pointer {activePlatform === os.id
							? 'bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]'
							: 'hover:bg-[var(--bg-surface)]'}"
					>
						<PlatformIcons platforms={[os.id]} size="lg" />
					</button>
				{/each}

				{#if hasAnyFilter}
					<a
						href="/"
						title="Reset filters"
						aria-label="Reset all filters"
						class="mt-auto rounded-[var(--radius-sm)] px-1.5 py-1 text-[10px] font-medium text-[var(--accent)] hover:bg-[var(--bg-surface)]"
					>
						Clear
					</a>
				{/if}
			</div>
		{:else}
			<!-- Expanded Panel: OS Icons + My Hardware + All 24 Categories -->
			<div class="flex-1 space-y-4 overflow-y-auto p-3.5 pr-4">
				<!-- 1. Prominent OS & Platform Icons -->
				<section>
					<div class="flex items-center justify-between gap-2">
						<h2 class="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
							Platforms
						</h2>
						{#if hasAnyFilter}
							<a href="/" class="text-[10px] text-[var(--accent)] hover:underline">
								Reset
							</a>
						{/if}
					</div>

					<div class="mt-2 grid grid-cols-4 gap-1.5">
						{#each OS_PLATFORMS as os}
							<button
								type="button"
								onclick={() => togglePlatform(os.id)}
								title={os.label}
								aria-label="Filter by {os.label}"
								aria-pressed={activePlatform === os.id}
								class="flex flex-col items-center justify-center gap-0.5 rounded-[var(--radius-sm)] py-1.5 transition-all cursor-pointer {activePlatform === os.id
									? 'bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]'
									: 'hover:bg-[var(--bg-surface)]'}"
							>
								<PlatformIcons platforms={[os.id]} size="lg" />
								<span class="text-[9px] text-[var(--text-muted)]">{os.label}</span>
							</button>
						{/each}
					</div>
				</section>

				<!-- 2. Hardware Selector -->
				<section class="border-t border-[var(--border-subtle)] pt-3">
					<label
						for="desktop-hw-select"
						class="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
					>
						My Hardware
					</label>
					<select
						id="desktop-hw-select"
						value={activeHardware}
						onchange={(e) => selectHardware(e.currentTarget.value)}
						class="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1.5 text-[11px] font-medium text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none cursor-pointer"
					>
						<option value="">All Devices &amp; GPUs</option>
						{#each HARDWARE_PROFILES as hw}
							<option value={hw.id}>{hw.label}</option>
						{/each}
					</select>

					<div class="mt-2 flex flex-wrap gap-1.5">
						{#if activePlatform || activeHardware}
							<button
								type="button"
								onclick={saveCurrentAsMyDevice}
								class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] cursor-pointer"
							>
								Save My Device
							</button>
						{/if}
						{#if savedDevice}
							<button
								type="button"
								onclick={applyMyDevice}
								class="rounded-[var(--radius-sm)] border border-[var(--accent)]/50 bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
							>
								Use My Device
							</button>
						{/if}
					</div>
				</section>

				<!-- 3. Categories List -->
				<section class="border-t border-[var(--border-subtle)] pt-3">
					<h2 class="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
						Categories
					</h2>
					<nav aria-label="Software categories" class="mt-1.5 space-y-0.5">
						<a
							href={buildFilterUrl({ substack: '' })}
							class="flex items-center justify-between rounded-[var(--radius-sm)] px-2 py-1 text-xs transition-colors {!activeSubstack
								? 'bg-[var(--accent-soft)] font-semibold text-[var(--text-primary)]'
								: 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'}"
						>
							<span>All Categories</span>
						</a>
						{#each substacks as sub}
							<a
								href={buildFilterUrl({ substack: sub.slug })}
								class="flex items-center justify-between rounded-[var(--radius-sm)] px-2 py-1 text-xs transition-colors {activeSubstack === sub.slug
									? 'bg-[var(--accent-soft)] font-semibold text-[var(--text-primary)]'
									: 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'}"
							>
								<span class="truncate">{sub.name}</span>
							</a>
						{/each}
					</nav>
				</section>
			</div>
		{/if}
	</div>
</aside>
