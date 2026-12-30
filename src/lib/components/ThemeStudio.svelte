<script lang="ts">
	import {
		ACCENT_SWATCHES,
		THEME_PRESETS,
		getPresetById,
		type DensityMode,
		type FontMode,
		type RadiusMode
	} from '$lib/themes/presets';
	import { themeState } from '$lib/themes/store.svelte';

	interface Props {
		embedded?: boolean;
		onClose?: () => void;
	}

	let { embedded = false, onClose }: Props = $props();

	let showAdvanced = $state(false);
	let importText = $state('');
	let importStatus = $state('');
	let copiedLook = $state(false);

	let activePreset = $derived(getPresetById(themeState.look.presetId));
	let currentAccent = $derived(themeState.look.accentOverride ?? activePreset.tokens.accent);

	const densities: { value: DensityMode; label: string }[] = [
		{ value: 'compact', label: 'Compact' },
		{ value: 'comfortable', label: 'Comfortable' },
		{ value: 'spacious', label: 'Spacious' }
	];

	const radii: { value: RadiusMode; label: string }[] = [
		{ value: 'sharp', label: 'Sharp' },
		{ value: 'crisp', label: 'Crisp' },
		{ value: 'rounded', label: 'Rounded' },
		{ value: 'soft', label: 'Soft' }
	];

	const fonts: { value: FontMode; label: string }[] = [
		{ value: 'inter', label: 'Inter' },
		{ value: 'jakarta', label: 'Jakarta' },
		{ value: 'grotesk', label: 'Grotesk' },
		{ value: 'mono', label: 'JetBrains Mono' }
	];

	async function copyLookJson() {
		try {
			await navigator.clipboard.writeText(themeState.exportJson());
			copiedLook = true;
			setTimeout(() => {
				copiedLook = false;
			}, 1800);
		} catch {
			copiedLook = false;
		}
	}

	function handleImport() {
		importStatus = '';
		const ok = themeState.importJson(importText);
		if (ok) {
			importStatus = 'Look imported and applied.';
			importText = '';
		} else {
			importStatus = 'Invalid Look JSON. Check formatting and try again.';
		}
	}
</script>

<div class="space-y-6">
	{#if !embedded}
		<div class="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
			<div>
				<h2 class="text-base font-semibold text-[var(--text-primary)]">Theme Studio</h2>
				<p class="mt-0.5 text-xs text-[var(--text-secondary)]">
					Customize presets, accent, density, radius, font, or share full Looks.
				</p>
			</div>
			<div class="flex items-center gap-2">
				<a
					href="/themes"
					onclick={() => onClose?.()}
					class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
				>
					Full Page
				</a>
				{#if onClose}
					<button
						type="button"
						onclick={onClose}
						aria-label="Close Theme Studio"
						class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
					>
						Close
					</button>
				{/if}
			</div>
		</div>
	{/if}

	<!-- Official Theme Presets -->
	<section>
		<div class="mb-3 flex items-center justify-between">
			<h3 class="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				Classic Dark ({THEME_PRESETS.filter((p) => p.category === 'dark').length})
			</h3>
			<button
				type="button"
				onclick={() => themeState.reset()}
				class="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
			>
				Reset Default
			</button>
		</div>

		<div class="grid grid-cols-1 gap-2.5 {embedded ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2'}">
			{#each THEME_PRESETS.filter((p) => p.category === 'dark') as preset}
				<button
					type="button"
					onclick={() => themeState.update({ presetId: preset.id, accentOverride: null })}
					class="flex flex-col gap-2 rounded-[var(--radius-md)] border p-3 text-left transition-colors cursor-pointer {themeState.look.presetId === preset.id
						? 'border-[var(--accent)] bg-[var(--accent-soft)]'
						: 'border-[var(--border-subtle)] bg-[var(--bg-base)] hover:border-[var(--border-strong)]'}"
				>
					<div class="flex items-center justify-between gap-2">
						<span class="text-sm font-medium text-[var(--text-primary)]">{preset.name}</span>
						<div class="flex items-center gap-1">
							<span class="h-3.5 w-3.5 rounded-full border border-white/15" style="background-color: {preset.tokens.bgBase}"></span>
							<span class="h-3.5 w-3.5 rounded-full border border-white/15" style="background-color: {preset.tokens.bgSurface}"></span>
							<span class="h-3.5 w-3.5 rounded-full border border-white/15" style="background-color: {preset.tokens.textPrimary}"></span>
							<span class="h-3.5 w-3.5 rounded-full border border-white/15" style="background-color: {preset.tokens.accent}"></span>
						</div>
					</div>
					<p class="text-[11px] text-[var(--text-muted)]">{preset.tagline}</p>
				</button>
			{/each}
		</div>

		<h3 class="mt-5 mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
			Bold &amp; Expressive ({THEME_PRESETS.filter((p) => p.category === 'bold').length})
		</h3>

		<div class="grid grid-cols-1 gap-2.5 {embedded ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2'}">
			{#each THEME_PRESETS.filter((p) => p.category === 'bold') as preset}
				<button
					type="button"
					onclick={() => themeState.update({ presetId: preset.id, accentOverride: null })}
					class="flex flex-col gap-2 rounded-[var(--radius-md)] border p-3 text-left transition-colors cursor-pointer {themeState.look.presetId === preset.id
						? 'border-[var(--accent)] bg-[var(--accent-soft)]'
						: 'border-[var(--border-subtle)] bg-[var(--bg-base)] hover:border-[var(--border-strong)]'}"
				>
					<div class="flex items-center justify-between gap-2">
						<span class="text-sm font-medium text-[var(--text-primary)]">{preset.name}</span>
						<div class="flex items-center gap-1">
							<span class="h-3.5 w-3.5 rounded-full border border-white/15" style="background-color: {preset.tokens.bgBase}"></span>
							<span class="h-3.5 w-3.5 rounded-full border border-white/15" style="background-color: {preset.tokens.bgSurface}"></span>
							<span class="h-3.5 w-3.5 rounded-full border border-white/15" style="background-color: {preset.tokens.textPrimary}"></span>
							<span class="h-3.5 w-3.5 rounded-full border border-white/15" style="background-color: {preset.tokens.accent}"></span>
						</div>
					</div>
					<p class="text-[11px] text-[var(--text-muted)]">{preset.tagline}</p>
				</button>
			{/each}
		</div>

		<h3 class="mt-5 mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
			Light Themes ({THEME_PRESETS.filter((p) => p.category === 'light').length})
		</h3>

		<div class="grid grid-cols-1 gap-2.5 {embedded ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2'}">
			{#each THEME_PRESETS.filter((p) => p.category === 'light') as preset}
				<button
					type="button"
					onclick={() => themeState.update({ presetId: preset.id, accentOverride: null })}
					class="flex flex-col gap-2 rounded-[var(--radius-md)] border p-3 text-left transition-colors cursor-pointer {themeState.look.presetId === preset.id
						? 'border-[var(--accent)] bg-[var(--accent-soft)]'
						: 'border-[var(--border-subtle)] bg-[var(--bg-base)] hover:border-[var(--border-strong)]'}"
				>
					<div class="flex items-center justify-between gap-2">
						<span class="text-sm font-medium text-[var(--text-primary)]">{preset.name}</span>
						<div class="flex items-center gap-1">
							<span class="h-3.5 w-3.5 rounded-full border border-black/15" style="background-color: {preset.tokens.bgBase}"></span>
							<span class="h-3.5 w-3.5 rounded-full border border-black/15" style="background-color: {preset.tokens.bgSurface}"></span>
							<span class="h-3.5 w-3.5 rounded-full border border-black/15" style="background-color: {preset.tokens.textPrimary}"></span>
							<span class="h-3.5 w-3.5 rounded-full border border-black/15" style="background-color: {preset.tokens.accent}"></span>
						</div>
					</div>
					<p class="text-[11px] text-[var(--text-muted)]">{preset.tagline}</p>
				</button>
			{/each}
		</div>
	</section>

	<!-- Accent Override -->
	<section class="border-t border-[var(--border-subtle)] pt-5">
		<div class="mb-2.5 flex items-center justify-between">
			<h3 class="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				Accent Color
			</h3>
			{#if themeState.look.accentOverride}
				<button
					type="button"
					onclick={() => themeState.update({ accentOverride: null })}
					class="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
				>
					Use preset default
				</button>
			{/if}
		</div>

		<div class="flex flex-wrap items-center gap-2">
			{#each ACCENT_SWATCHES as swatch}
				<button
					type="button"
					aria-label="Set accent color {swatch}"
					onclick={() => themeState.update({ accentOverride: swatch })}
					class="h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 cursor-pointer {currentAccent.toLowerCase() === swatch.toLowerCase()
						? 'border-[var(--text-primary)] scale-110'
						: 'border-transparent'}"
					style="background-color: {swatch}"
				></button>
			{/each}

			<label
				class="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1 text-xs text-[var(--text-secondary)] cursor-pointer"
			>
				<span>Custom</span>
				<input
					type="color"
					value={currentAccent}
					oninput={(e) => themeState.update({ accentOverride: e.currentTarget.value })}
					class="h-4 w-5 cursor-pointer border-0 bg-transparent p-0"
				/>
			</label>
		</div>
	</section>

	<!-- Layout Density, Radius & Font -->
	<section class="grid grid-cols-1 gap-4 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-3">
		<div>
			<h3 class="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				Density
			</h3>
			<div class="flex flex-wrap gap-1.5">
				{#each densities as d}
					<button
						type="button"
						onclick={() => themeState.update({ density: d.value })}
						class="rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs cursor-pointer {themeState.look.density === d.value
							? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
							: 'border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
					>
						{d.label}
					</button>
				{/each}
			</div>
		</div>

		<div>
			<h3 class="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				Corners
			</h3>
			<div class="flex flex-wrap gap-1.5">
				{#each radii as r}
					<button
						type="button"
						onclick={() => themeState.update({ radius: r.value })}
						class="rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs cursor-pointer {themeState.look.radius === r.value
							? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
							: 'border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
					>
						{r.label}
					</button>
				{/each}
			</div>
		</div>

		<div>
			<h3 class="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				Typography
			</h3>
			<div class="flex flex-wrap gap-1.5">
				{#each fonts as f}
					<button
						type="button"
						onclick={() => themeState.update({ font: f.value })}
						class="rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs cursor-pointer {themeState.look.font === f.value
							? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
							: 'border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
					>
						{f.label}
					</button>
				{/each}
			</div>
		</div>
	</section>

	<!-- Progressive Disclosure: Custom CSS & Shareable Looks -->
	<section class="border-t border-[var(--border-subtle)] pt-5">
		<button
			type="button"
			onclick={() => (showAdvanced = !showAdvanced)}
			class="flex w-full items-center justify-between text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
		>
			<span>Advanced: Custom CSS &amp; Shareable Looks</span>
			<span class="font-mono text-[var(--text-muted)]">{showAdvanced ? '[-]' : '[+]'}</span>
		</button>

		{#if showAdvanced}
			<div class="mt-4 space-y-5">
				<div>
					<label for="custom-css-editor" class="block text-xs font-medium text-[var(--text-secondary)]">
						Theme with Code (Live Custom CSS)
					</label>
					<textarea
						id="custom-css-editor"
						rows={4}
						value={themeState.look.customCss}
						oninput={(e) => themeState.update({ customCss: e.currentTarget.value })}
						placeholder="/* Example: :root &#123; --accent: #00f0b5; &#125; */"
						class="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-2.5 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
					></textarea>
				</div>

				<div class="space-y-2.5">
					<div class="flex items-center justify-between">
						<span class="text-xs font-medium text-[var(--text-secondary)]">
							Export / Import Look JSON
						</span>
						<button
							type="button"
							onclick={copyLookJson}
							class="rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
						>
							{copiedLook ? 'Copied Look JSON' : 'Copy My Look'}
						</button>
					</div>

					<textarea
						rows={3}
						bind:value={importText}
						placeholder="Paste someone else's Stacks Look JSON here..."
						class="w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-2.5 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
					></textarea>

					<div class="flex items-center justify-between gap-2">
						{#if importStatus}
							<p class="text-xs text-[var(--text-secondary)]" role="status">{importStatus}</p>
						{:else}
							<span></span>
						{/if}
						<button
							type="button"
							disabled={!importText.trim()}
							onclick={handleImport}
							class="rounded-[var(--radius-sm)] bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
						>
							Import Look
						</button>
					</div>
				</div>
			</div>
		{/if}
	</section>
</div>
