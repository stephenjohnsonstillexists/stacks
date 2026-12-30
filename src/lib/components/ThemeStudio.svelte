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
		{ value: 'comfortable', label: 'Normal' },
		{ value: 'spacious', label: 'Spacious' }
	];

	const radii: { value: RadiusMode; label: string }[] = [
		{ value: 'sharp', label: 'Sharp' },
		{ value: 'crisp', label: 'Crisp' },
		{ value: 'rounded', label: 'Round' },
		{ value: 'soft', label: 'Soft' }
	];

	const fonts: { value: FontMode; label: string }[] = [
		{ value: 'inter', label: 'Inter' },
		{ value: 'jakarta', label: 'Jakarta' },
		{ value: 'grotesk', label: 'Grotesk' },
		{ value: 'mono', label: 'Mono' }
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
			importStatus = 'Look imported.';
			importText = '';
		} else {
			importStatus = 'Invalid Look JSON.';
		}
	}
</script>

<div class="space-y-4">
	{#if !embedded}
		<div class="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
			<h2 class="text-sm font-semibold text-[var(--text-primary)]">Theme</h2>
			<div class="flex items-center gap-2 text-xs">
				<button
					type="button"
					onclick={() => themeState.reset()}
					class="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
				>
					Reset
				</button>
				{#if onClose}
					<button
						type="button"
						onclick={onClose}
						aria-label="Close Theme Menu"
						class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-2 py-0.5 text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
					>
						Done
					</button>
				{/if}
			</div>
		</div>
	{/if}

	<!-- Compact Theme Preset Dropdown -->
	<section class="space-y-1.5">
		<div class="flex items-center justify-between">
			<label
				for="theme-preset-select"
				class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
			>
				Preset
			</label>
			<div class="flex items-center gap-1" aria-hidden="true">
				<span class="h-3 w-3 rounded-full border border-white/15" style="background-color: {activePreset.tokens.bgBase}"></span>
				<span class="h-3 w-3 rounded-full border border-white/15" style="background-color: {activePreset.tokens.bgSurface}"></span>
				<span class="h-3 w-3 rounded-full border border-white/15" style="background-color: {activePreset.tokens.textPrimary}"></span>
				<span class="h-3 w-3 rounded-full border border-white/15" style="background-color: {currentAccent}"></span>
			</div>
		</div>

		<select
			id="theme-preset-select"
			value={themeState.look.presetId}
			onchange={(e) => themeState.update({ presetId: e.currentTarget.value, accentOverride: null })}
			class="w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-base)] px-2.5 py-1.5 text-sm font-medium text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none cursor-pointer"
		>
			<optgroup label="Dark">
				{#each THEME_PRESETS.filter((p) => p.category === 'dark') as preset}
					<option value={preset.id}>{preset.name}</option>
				{/each}
			</optgroup>
			<optgroup label="Bold">
				{#each THEME_PRESETS.filter((p) => p.category === 'bold') as preset}
					<option value={preset.id}>{preset.name}</option>
				{/each}
			</optgroup>
			<optgroup label="Light">
				{#each THEME_PRESETS.filter((p) => p.category === 'light') as preset}
					<option value={preset.id}>{preset.name}</option>
				{/each}
			</optgroup>
		</select>
		<p class="text-[11px] text-[var(--text-muted)]">{activePreset.tagline}</p>
	</section>

	<!-- Accent Swatches + Custom Color -->
	<section class="space-y-2 border-t border-[var(--border-subtle)] pt-3.5">
		<div class="flex items-center justify-between">
			<span class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				Accent
			</span>
			{#if themeState.look.accentOverride}
				<button
					type="button"
					onclick={() => themeState.update({ accentOverride: null })}
					class="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
				>
					Default
				</button>
			{/if}
		</div>

		<div class="flex flex-wrap items-center gap-1.5">
			{#each ACCENT_SWATCHES as swatch}
				<button
					type="button"
					aria-label="Set accent {swatch}"
					onclick={() => themeState.update({ accentOverride: swatch })}
					class="h-6 w-6 rounded-full border-2 transition-transform hover:scale-110 cursor-pointer {currentAccent.toLowerCase() === swatch.toLowerCase()
						? 'border-[var(--text-primary)] scale-110'
						: 'border-transparent'}"
					style="background-color: {swatch}"
				></button>
			{/each}

			<label
				class="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)] cursor-pointer"
			>
				<span>Pick</span>
				<input
					type="color"
					value={currentAccent}
					oninput={(e) => themeState.update({ accentOverride: e.currentTarget.value })}
					class="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
				/>
			</label>
		</div>
	</section>

	<!-- Font, Size/Density, Corners -->
	<section class="space-y-3 border-t border-[var(--border-subtle)] pt-3.5">
		<div>
			<span class="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				Font
			</span>
			<div class="grid grid-cols-4 gap-1">
				{#each fonts as f}
					<button
						type="button"
						onclick={() => themeState.update({ font: f.value })}
						class="rounded-[var(--radius-sm)] border py-1 text-xs cursor-pointer {themeState.look.font === f.value
							? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--text-primary)]'
							: 'border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
					>
						{f.label}
					</button>
				{/each}
			</div>
		</div>

		<div>
			<span class="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				Size / Density
			</span>
			<div class="grid grid-cols-3 gap-1">
				{#each densities as d}
					<button
						type="button"
						onclick={() => themeState.update({ density: d.value })}
						class="rounded-[var(--radius-sm)] border py-1 text-xs cursor-pointer {themeState.look.density === d.value
							? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--text-primary)]'
							: 'border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
					>
						{d.label}
					</button>
				{/each}
			</div>
		</div>

		<div>
			<span class="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				Corners
			</span>
			<div class="grid grid-cols-4 gap-1">
				{#each radii as r}
					<button
						type="button"
						onclick={() => themeState.update({ radius: r.value })}
						class="rounded-[var(--radius-sm)] border py-1 text-xs cursor-pointer {themeState.look.radius === r.value
							? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--text-primary)]'
							: 'border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
					>
						{r.label}
					</button>
				{/each}
			</div>
		</div>
	</section>

	<!-- Progressive Disclosure: Custom CSS & Shareable Looks -->
	<section class="border-t border-[var(--border-subtle)] pt-3">
		<button
			type="button"
			onclick={() => (showAdvanced = !showAdvanced)}
			class="flex w-full items-center justify-between text-left text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
		>
			<span>Custom CSS &amp; Share Look</span>
			<span class="font-mono">{showAdvanced ? '[-]' : '[+]'}</span>
		</button>

		{#if showAdvanced}
			<div class="mt-3 space-y-3">
				<textarea
					rows={3}
					value={themeState.look.customCss}
					oninput={(e) => themeState.update({ customCss: e.currentTarget.value })}
					placeholder="/* Custom CSS overrides */"
					class="w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-2 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
				></textarea>

				<div class="flex items-center justify-between gap-2">
					<button
						type="button"
						onclick={copyLookJson}
						class="rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
					>
						{copiedLook ? 'Copied JSON' : 'Copy Look'}
					</button>
					{#if importStatus}
						<span class="text-[11px] text-[var(--text-secondary)]">{importStatus}</span>
					{/if}
				</div>

				<div class="flex gap-1.5">
					<input
						type="text"
						bind:value={importText}
						placeholder="Paste Look JSON..."
						class="min-w-0 flex-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
					/>
					<button
						type="button"
						disabled={!importText.trim()}
						onclick={handleImport}
						class="rounded-[var(--radius-sm)] bg-[var(--accent)] px-2.5 py-1 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
					>
						Import
					</button>
				</div>
			</div>
		{/if}
	</section>
</div>
