<script lang="ts">
	import { goto } from '$app/navigation';
	import PlatformIcons from '$lib/components/PlatformIcons.svelte';

	interface SubstackItem {
		id: string;
		slug: string;
		name: string;
	}

	interface StackSummary {
		slug: string;
		name: string;
		purpose: string;
	}

	interface BuilderSummary {
		name: string;
		username: string | null;
	}

	interface SearchResult {
		slug: string;
		name: string;
		tagline: string;
		category: string;
		platforms: string[];
	}

	interface Props {
		open: boolean;
		onClose: () => void;
		substacks: SubstackItem[];
		stacks: StackSummary[];
		builders: BuilderSummary[];
	}

	let { open, onClose, substacks, stacks, builders }: Props = $props();

	let query = $state('');
	let inputEl: HTMLInputElement | undefined = $state();
	let toolResults = $state<SearchResult[]>([]);
	let loading = $state(false);
	let activeIndex = $state(0);
	let fetchTimer: ReturnType<typeof setTimeout> | null = null;

	const QUICK_ACTIONS = [
		{ label: 'Discover Feed', hint: 'Home', href: '/' },
		{ label: 'Alternatives Explorer', hint: 'Compare tools', href: '/alternatives' },
		{ label: 'Create a Community Stack', hint: 'New Stack', href: '/stacks/new' },
		{ label: 'Drop a Find (Submit Tool)', hint: 'People Feed', href: '/submit' },
		{ label: 'My Stack', hint: 'Your setup', href: '/my-stack' },
		{ label: 'Public Builders Directory', hint: 'Builders', href: '/people' },
		{ label: 'Public Moderation Log', hint: 'Transparency', href: '/mod-log' }
	];

	$effect(() => {
		if (open) {
			query = '';
			activeIndex = 0;
			fetchTools('');
			setTimeout(() => inputEl?.focus(), 10);
		}
	});

	async function fetchTools(q: string) {
		loading = true;
		try {
			const res = await fetch(`/api/search?q=${encodeURIComponent(q)}&limit=8`);
			if (res.ok) {
				const data = await res.json();
				toolResults = data.results ?? [];
			}
		} finally {
			loading = false;
		}
	}

	function onQueryInput() {
		activeIndex = 0;
		if (fetchTimer) clearTimeout(fetchTimer);
		fetchTimer = setTimeout(() => fetchTools(query.trim()), 150);
	}

	let matchingStacks = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return stacks.slice(0, 4);
		return stacks
			.filter((s) => s.name.toLowerCase().includes(q) || s.purpose.toLowerCase().includes(q))
			.slice(0, 5);
	});

	let matchingCategories = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return [];
		return substacks.filter((s) => s.name.toLowerCase().includes(q)).slice(0, 4);
	});

	let matchingBuilders = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return [];
		return builders
			.filter(
				(b) =>
					b.name.toLowerCase().includes(q) ||
					(b.username?.toLowerCase().includes(q) ?? false)
			)
			.slice(0, 3);
	});

	let matchingActions = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return QUICK_ACTIONS.slice(0, 4);
		return QUICK_ACTIONS.filter(
			(a) => a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q)
		);
	});

	interface PaletteEntry {
		kind: 'Tool' | 'Stack' | 'Category' | 'Builder' | 'Go to';
		title: string;
		subtitle: string;
		href: string;
		platforms?: string[];
	}

	let flatItems = $derived.by<PaletteEntry[]>(() => {
		const list: PaletteEntry[] = [];
		for (const t of toolResults) {
			list.push({
				kind: 'Tool',
				title: t.name,
				subtitle: t.tagline,
				href: `/projects/${t.slug}`,
				platforms: t.platforms
			});
		}
		for (const s of matchingStacks) {
			list.push({
				kind: 'Stack',
				title: s.name,
				subtitle: s.purpose,
				href: `/stacks/${s.slug}`
			});
		}
		for (const c of matchingCategories) {
			list.push({
				kind: 'Category',
				title: c.name,
				subtitle: 'Filter feed by category',
				href: `/?substack=${c.slug}`
			});
		}
		for (const b of matchingBuilders) {
			if (b.username) {
				list.push({
					kind: 'Builder',
					title: b.name,
					subtitle: `@${b.username}'s Stack`,
					href: `/u/${b.username}`
				});
			}
		}
		for (const a of matchingActions) {
			list.push({
				kind: 'Go to',
				title: a.label,
				subtitle: a.hint,
				href: a.href
			});
		}
		return list;
	});

	function navigateTo(href: string) {
		onClose();
		goto(href);
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			activeIndex = flatItems.length > 0 ? (activeIndex + 1) % flatItems.length : 0;
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			activeIndex =
				flatItems.length > 0 ? (activeIndex - 1 + flatItems.length) % flatItems.length : 0;
		} else if (event.key === 'Enter' && flatItems[activeIndex]) {
			event.preventDefault();
			navigateTo(flatItems[activeIndex].href);
		}
	}
</script>

{#if open}
	<div class="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-16 backdrop-blur-xs">
		<button
			type="button"
			aria-label="Close command palette"
			onclick={onClose}
			class="fixed inset-0 cursor-default"
		></button>

		<div
			role="dialog"
			aria-modal="true"
			aria-label="Quick Jump Command Palette"
			class="relative z-10 w-full max-w-lg overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
		>
			<div class="flex items-center gap-2 border-b border-[var(--border-subtle)] px-3.5 py-2.5">
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="h-4 w-4 shrink-0 text-[var(--text-muted)]"
					aria-hidden="true"
				>
					<circle cx="11" cy="11" r="8" />
					<line x1="21" y1="21" x2="16.65" y2="16.65" />
				</svg>
				<input
					bind:this={inputEl}
					type="search"
					bind:value={query}
					oninput={onQueryInput}
					onkeydown={handleKeydown}
					placeholder="Jump to any tool, stack, category, or builder..."
					class="min-w-0 flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
				/>
				<kbd class="hidden sm:inline rounded border border-[var(--border-subtle)] bg-[var(--bg-base)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
					Esc
				</kbd>
			</div>

			<div class="max-h-[60vh] overflow-y-auto p-1.5">
				{#if loading && flatItems.length === 0}
					<p class="p-4 text-center text-xs text-[var(--text-muted)]">Searching...</p>
				{:else if flatItems.length === 0}
					<p class="p-4 text-center text-xs text-[var(--text-muted)]">
						No matches for "{query}".
					</p>
				{:else}
					{#each flatItems as item, idx}
						<button
							type="button"
							onclick={() => navigateTo(item.href)}
							onmouseenter={() => (activeIndex = idx)}
							class="flex w-full items-center justify-between gap-3 rounded-[var(--radius-sm)] px-3 py-2 text-left transition-colors cursor-pointer {idx === activeIndex
								? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
								: 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'}"
						>
							<div class="min-w-0 flex-1">
								<div class="flex items-center gap-2">
									<span class="truncate text-xs font-semibold text-[var(--text-primary)]">
										{item.title}
									</span>
									{#if item.platforms && item.platforms.length > 0}
										<PlatformIcons platforms={item.platforms.slice(0, 4)} size="sm" />
									{/if}
								</div>
								<p class="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
									{item.subtitle}
								</p>
							</div>
							<span class="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-base)] px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-muted)]">
								{item.kind}
							</span>
						</button>
					{/each}
				{/if}
			</div>
		</div>
	</div>
{/if}
