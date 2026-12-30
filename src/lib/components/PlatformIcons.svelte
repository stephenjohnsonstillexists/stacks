<script lang="ts">
	interface Props {
		platforms: string[];
		size?: 'sm' | 'md' | 'lg';
	}

	let { platforms, size = 'sm' }: Props = $props();

	let boxClass = $derived(
		size === 'lg' ? 'h-7 w-7' : size === 'md' ? 'h-6 w-6' : 'h-5 w-5'
	);
	let iconClass = $derived(
		size === 'lg' ? 'h-5 w-5' : size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'
	);
	let penguinClass = $derived(
		size === 'lg' ? 'h-6 w-6' : size === 'md' ? 'h-5 w-5' : 'h-4 w-4'
	);
	let winClass = $derived(
		size === 'lg' ? 'h-4.5 w-4.5' : size === 'md' ? 'h-3.5 w-3.5' : 'h-3 w-3'
	);

	const labels: Record<string, string> = {
		linux: 'Linux',
		macos: 'macOS',
		windows: 'Windows',
		docker: 'Docker',
		android: 'Android',
		ios: 'iOS',
		freebsd: 'FreeBSD',
		web: 'Web'
	};

	function labelFor(p: string): string {
		return labels[p.toLowerCase()] ?? p;
	}
</script>

{#if platforms.length > 0}
	<div class="inline-flex items-center gap-1.5">
		{#each platforms as raw}
			<span
				class="group/plat relative inline-flex {boxClass} items-center justify-center transition-transform hover:scale-110"
				title={labelFor(raw)}
				aria-label={labelFor(raw)}
			>
				{#if raw.toLowerCase() === 'linux'}
					<!-- Linux Tux Penguin (multi-color classic penguin) -->
					<svg viewBox="0 0 24 24" class={penguinClass} aria-hidden="true">
						<!-- Body & flippers -->
						<path
							d="M12 2.2c-2.3 0-3.8 1.6-3.8 4.1 0 1.2.2 2.2-.2 3.1-.7 1.4-2.5 3.1-2.8 5.2-.2 1.2.4 2.2 1.3 2.7l1.2-1.8c.2 1.8 1.7 3.5 4.3 3.5s4.1-1.7 4.3-3.5l1.2 1.8c.9-.5 1.5-1.5 1.3-2.7-.3-2.1-2.1-3.8-2.8-5.2-.4-.9-.2-1.9-.2-3.1 0-2.5-1.5-4.1-3.8-4.1z"
							fill="#1F242D"
							stroke="#D1D5DB"
							stroke-width="0.6"
						/>
						<!-- White belly -->
						<ellipse cx="12" cy="14.2" rx="3.4" ry="4.1" fill="#F8FAFC" />
						<!-- Eyes -->
						<circle cx="10.5" cy="6.1" r="1.05" fill="#F8FAFC" />
						<circle cx="13.5" cy="6.1" r="1.05" fill="#F8FAFC" />
						<circle cx="10.6" cy="6.1" r="0.5" fill="#111827" />
						<circle cx="13.4" cy="6.1" r="0.5" fill="#111827" />
						<!-- Beak -->
						<path d="M10.4 7.7c.9-.5 2.3-.5 3.2 0 .3.2.2.8-.3 1.1-.7.5-1.9.5-2.6 0-.5-.3-.6-.9-.3-1.1z" fill="#F59E0B" />
						<!-- Feet -->
						<ellipse cx="8.9" cy="19.6" rx="2.3" ry="1.2" fill="#F59E0B" />
						<ellipse cx="15.1" cy="19.6" rx="2.3" ry="1.2" fill="#F59E0B" />
					</svg>
				{:else if raw.toLowerCase() === 'macos'}
					<!-- Apple (official silver) -->
					<svg viewBox="0 0 24 24" fill="#A2AAAD" class={iconClass} aria-hidden="true">
						<path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
					</svg>
				{:else if raw.toLowerCase() === 'windows'}
					<!-- Windows 4-pane (official Windows blue) -->
					<svg viewBox="0 0 24 24" fill="#00A4EF" class={winClass} aria-hidden="true">
						<path d="M3 4.5 11.2 3.3v8H3v-6.8zm9.3-1.3L21 2v9.3h-8.7V3.2zM3 12.7h8.2v8L3 19.5v-6.8zm9.3 0H21V22l-8.7-1.2v-8.1z" />
					</svg>
				{:else if raw.toLowerCase() === 'docker'}
					<!-- Docker (official Docker blue) -->
					<svg viewBox="0 0 24 24" fill="#2496ED" class={iconClass} aria-hidden="true">
						<path d="M13.98 11.08h2.12v-1.9h-2.12v1.9zm-2.55 0h2.12v-1.9h-2.12v1.9zm-2.55 0h2.12v-1.9H8.88v1.9zm-2.55 0h2.12v-1.9H6.33v1.9zm2.55-2.3h2.12v-1.9H8.88v1.9zm2.55 0h2.12v-1.9h-2.12v1.9zm2.55 0h2.12v-1.9h-2.12v1.9zm-2.55-2.3h2.12v-1.9h-2.12v1.9zm9.82 5.1c-.5-.34-1.65-.46-2.54-.3-.12-.84-.62-1.57-1.34-2.06l-.3-.2-.2.3c-.4.6-.52 1.58-.44 2.34.08.56.28 1.04.62 1.38-.42.24-1.1.4-1.82.4H2.7c-.24 1.34-.06 3.16.84 4.54 1.06 1.62 2.94 2.44 5.56 2.44 4.94 0 8.58-2.28 10.3-6.44.76.02 2.4.02 3.24-1.6l.14-.28-.53-.52z" />
					</svg>
				{:else if raw.toLowerCase() === 'android'}
					<!-- Android (official Android green) -->
					<svg viewBox="0 0 24 24" fill="#3DDC84" class={iconClass} aria-hidden="true">
						<path d="M17.6 9.48l1.84-3.18a.5.5 0 1 0-.87-.5l-1.87 3.24A11.4 11.4 0 0 0 12 8c-1.7 0-3.3.38-4.7 1.04L5.43 5.8a.5.5 0 0 0-.87.5L6.4 9.48C3.8 10.94 2.1 13.6 2 16.7h20c-.1-3.1-1.8-5.76-4.4-7.22zM7.5 14a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm9 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2z" />
					</svg>
				{:else if raw.toLowerCase() === 'ios'}
					<!-- iOS (official iOS blue iPhone silhouette with Dynamic Island) -->
					<svg viewBox="0 0 24 24" class={iconClass} aria-hidden="true">
						<rect x="6" y="2" width="12" height="20" rx="3" fill="#007AFF" />
						<rect x="7.5" y="3.5" width="9" height="17" rx="2" fill="#0F172A" />
						<rect x="10" y="4.5" width="4" height="1.2" rx="0.6" fill="#007AFF" />
						<rect x="9.5" y="18.6" width="5" height="0.9" rx="0.45" fill="#93C5FD" />
					</svg>
				{:else if raw.toLowerCase() === 'freebsd'}
					<!-- FreeBSD (official FreeBSD crimson horned orb) -->
					<svg viewBox="0 0 24 24" class={iconClass} aria-hidden="true">
						<circle cx="12" cy="13.2" r="7.2" fill="#AB2B28" />
						<path d="M6.2 9.4C4.2 7.2 4.3 4.3 6.1 3.3c1.6-.8 3.6.7 4.4 2.8" fill="#AB2B28" />
						<path d="M17.8 9.4c2-2.2 1.9-5.1.1-6.1-1.6-.8-3.6.7-4.4 2.8" fill="#AB2B28" />
						<circle cx="9.6" cy="12.2" r="1.15" fill="#FEE2E2" />
						<circle cx="14.4" cy="12.2" r="1.15" fill="#FEE2E2" />
						<path d="M9.4 15.6c1.5 1.1 3.7 1.1 5.2 0" fill="none" stroke="#FEE2E2" stroke-width="1.3" stroke-linecap="round" />
					</svg>
				{:else}
					<!-- Web / Globe -->
					<svg viewBox="0 0 24 24" fill="none" stroke="#38BDF8" stroke-width="2" class={iconClass} aria-hidden="true">
						<circle cx="12" cy="12" r="9" />
						<path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
					</svg>
				{/if}

				<span
					role="tooltip"
					class="pointer-events-none absolute bottom-full left-1/2 z-30 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-base)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-primary)] opacity-0 shadow-lg transition-opacity group-hover/plat:opacity-100"
				>
					{labelFor(raw)}
				</span>
			</span>
		{/each}
	</div>
{/if}
