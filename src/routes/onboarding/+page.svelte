<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import AvatarBadge from '$lib/components/AvatarBadge.svelte';
	import PlatformIcons from '$lib/components/PlatformIcons.svelte';
	import { HARDWARE_PROFILES, OS_PLATFORMS } from '$lib/platforms';
	import type { StackVisibility } from '$lib/server/profiles';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let selectedOs = $state<string[]>([]);
	let selectedHardware = $state('');
	let bio = $state('');
	let visibility = $state<StackVisibility>('public');
	let avatarUrl = $state<string | null>(null);
	let selectedToolIds = $state<string[]>([]);
	let toolFilter = $state('');
	let initialized = $state(false);

	let uploadingAvatar = $state(false);
	let saving = $state(false);
	let errorMessage = $state('');

	const STARTER_AVATARS = [
		{ url: '/avatars/oslo.jpg', label: 'Warm Studio' },
		{ url: '/avatars/mira.jpg', label: 'Cyan Lab' },
		{ url: '/avatars/kade.jpg', label: 'Server Rack' },
		{ url: '/avatars/vex.jpg', label: 'Obsidian' }
	];

	$effect(() => {
		if (initialized) return;
		initialized = true;
		bio = data.profile.bio ?? '';
		visibility = (data.profile.stackVisibility as StackVisibility) ?? 'public';
		avatarUrl = data.profile.image ?? null;
	});

	let visibleTools = $derived(
		data.starterTools.filter((t) => {
			if (!toolFilter.trim()) return true;
			const q = toolFilter.toLowerCase();
			return t.name.toLowerCase().includes(q) || t.tagline.toLowerCase().includes(q);
		})
	);

	function toggleOs(id: string) {
		if (selectedOs.includes(id)) {
			selectedOs = selectedOs.filter((x) => x !== id);
		} else {
			selectedOs = [...selectedOs, id];
		}
	}

	function toggleTool(id: string) {
		if (selectedToolIds.includes(id)) {
			selectedToolIds = selectedToolIds.filter((x) => x !== id);
		} else {
			selectedToolIds = [...selectedToolIds, id];
		}
	}

	async function handleAvatarUpload(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		uploadingAvatar = true;
		errorMessage = '';
		try {
			const formData = new FormData();
			formData.append('file', file);
			const res = await fetch('/api/profile/avatar', {
				method: 'POST',
				body: formData
			});
			const payload = await res.json();
			if (!res.ok) {
				errorMessage = payload.error ?? 'Could not upload avatar.';
				return;
			}
			avatarUrl = payload.image;
		} catch {
			errorMessage = 'Network error while uploading avatar.';
		} finally {
			uploadingAvatar = false;
			input.value = '';
		}
	}

	async function selectStarterAvatar(url: string) {
		uploadingAvatar = true;
		errorMessage = '';
		try {
			const res = await fetch('/api/profile/avatar', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ avatarUrl: url })
			});
			const payload = await res.json();
			if (res.ok) {
				avatarUrl = payload.image;
			}
		} finally {
			uploadingAvatar = false;
		}
	}

	async function finishOnboarding(event: SubmitEvent) {
		event.preventDefault();
		saving = true;
		errorMessage = '';

		try {
			const hwObj: Record<string, unknown> = {};
			if (selectedOs.length > 0) hwObj.platforms = selectedOs;
			if (selectedHardware) {
				const hwDef = HARDWARE_PROFILES.find((h) => h.id === selectedHardware);
				hwObj.hardware = hwDef?.label ?? selectedHardware;
			}

			const profileRes = await fetch('/api/profile', {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					bio: bio.trim() || null,
					hardwareProfile: Object.keys(hwObj).length > 0 ? JSON.stringify(hwObj) : null,
					stackVisibility: visibility
				})
			});

			if (!profileRes.ok) {
				const err = await profileRes.json();
				errorMessage = err.error ?? 'Could not save profile.';
				return;
			}

			// Bulk-add quick-tapped starter tools to My Stack
			await Promise.all(
				selectedToolIds.map((projectId) =>
					fetch('/api/my-stack', {
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify({
							targetType: 'project',
							targetId: projectId,
							usageStatus: 'running'
						})
					})
				)
			);

			await invalidateAll();
			if (data.profile.username) {
				await goto(`/u/${data.profile.username}`);
			} else {
				await goto('/my-stack');
			}
		} catch {
			errorMessage = 'Network error while finishing setup.';
		} finally {
			saving = false;
		}
	}
</script>

<div class="mb-4 flex items-center justify-between text-xs text-[var(--text-muted)]">
	<span>Welcome, <strong class="text-[var(--text-primary)]">{data.profile.name}</strong></span>
	<a href="/" class="hover:text-[var(--text-primary)]">Skip for now -&gt;</a>
</div>

<form
	onsubmit={finishOnboarding}
	class="space-y-5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
>
	<div>
		<h1 class="text-lg font-bold tracking-tight text-[var(--text-primary)]">
			Set up your Stack in 30 seconds
		</h1>
		<p class="mt-0.5 text-xs text-[var(--text-secondary)]">
			Pick your avatar, devices, and a few tools you already run so your profile is immediately useful.
		</p>
	</div>

	<!-- 1. Profile Picture -->
	<section class="border-t border-[var(--border-subtle)] pt-4">
		<h2 class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
			1. Profile Picture
		</h2>
		<div class="mt-2.5 flex flex-wrap items-center gap-3">
			<AvatarBadge name={data.profile.name} image={avatarUrl} size="lg" />

			<label class="rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-base)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer">
				{uploadingAvatar ? 'Uploading...' : 'Upload Photo'}
				<input
					type="file"
					accept="image/jpeg,image/png,image/webp"
					onchange={handleAvatarUpload}
					class="sr-only"
				/>
			</label>

			<div class="flex items-center gap-1.5">
				<span class="text-[11px] text-[var(--text-muted)]">or pick:</span>
				{#each STARTER_AVATARS as preset}
					<button
						type="button"
						onclick={() => selectStarterAvatar(preset.url)}
						title={preset.label}
						class="rounded-full p-0.5 transition-all cursor-pointer {avatarUrl === preset.url
							? 'ring-2 ring-[var(--accent)]'
							: 'opacity-75 hover:opacity-100'}"
					>
						<img src={preset.url} alt={preset.label} class="h-7 w-7 rounded-full object-cover" />
					</button>
				{/each}
			</div>
		</div>
	</section>

	<!-- 2. OS & Hardware -->
	<section class="border-t border-[var(--border-subtle)] pt-4">
		<h2 class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
			2. What do you run on?
		</h2>
		<div class="mt-2.5 flex flex-wrap gap-2">
			{#each OS_PLATFORMS as os}
				<button
					type="button"
					onclick={() => toggleOs(os.id)}
					aria-pressed={selectedOs.includes(os.id)}
					class="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs transition-all cursor-pointer {selectedOs.includes(os.id)
						? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--text-primary)]'
						: 'border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'}"
				>
					<PlatformIcons platforms={[os.id]} size="sm" />
					<span>{os.label}</span>
				</button>
			{/each}
		</div>

		<div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
			<div>
				<label for="onboard-hw" class="block text-xs font-medium text-[var(--text-secondary)]">
					Primary Hardware
				</label>
				<select
					id="onboard-hw"
					bind:value={selectedHardware}
					class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
				>
					<option value="">Select hardware (optional)</option>
					{#each HARDWARE_PROFILES as hw}
						<option value={hw.id}>{hw.label}</option>
					{/each}
				</select>
			</div>

			<div>
				<span class="block text-xs font-medium text-[var(--text-secondary)]">
					Stack Visibility
				</span>
				<div class="mt-1 grid grid-cols-3 gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-0.5 text-[11px]">
					{#each ['public', 'unlisted', 'private'] as const as vis}
						<button
							type="button"
							onclick={() => (visibility = vis)}
							class="rounded-[var(--radius-sm)] py-1 capitalize transition-colors cursor-pointer {visibility === vis
								? 'bg-[var(--accent)] font-semibold text-white'
								: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
						>
							{vis}
						</button>
					{/each}
				</div>
			</div>
		</div>

		<div class="mt-3">
			<label for="onboard-bio" class="block text-xs font-medium text-[var(--text-secondary)]">
				Short Bio (optional)
			</label>
			<input
				id="onboard-bio"
				type="text"
				bind:value={bio}
				placeholder="e.g. Linux desktop tinkering, homelab Docker stacks, and local LLMs."
				class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
			/>
		</div>
	</section>

	<!-- 3. Quick-Tap Starter Tools -->
	<section class="border-t border-[var(--border-subtle)] pt-4">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<h2 class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				3. Tap tools you already run ({selectedToolIds.length} selected)
			</h2>
			<input
				type="search"
				bind:value={toolFilter}
				placeholder="Filter tools..."
				aria-label="Filter starter tools"
				class="w-40 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1 text-[11px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
			/>
		</div>

		<div class="mt-2.5 grid max-h-56 grid-cols-2 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-3">
			{#each visibleTools as tool}
				<button
					type="button"
					onclick={() => toggleTool(tool.id)}
					aria-pressed={selectedToolIds.includes(tool.id)}
					class="flex items-center justify-between gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer {selectedToolIds.includes(tool.id)
						? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--text-primary)]'
						: 'border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'}"
				>
					<span class="truncate">{tool.name}</span>
					<span class="shrink-0 font-mono text-[10px]">
						{selectedToolIds.includes(tool.id) ? '✓' : '+'}
					</span>
				</button>
			{/each}
		</div>
	</section>

	{#if errorMessage}
		<p class="text-xs text-rose-400" role="alert">{errorMessage}</p>
	{/if}

	<div class="flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] pt-3">
		<a
			href="/"
			class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
		>
			Skip
		</a>
		<button
			type="submit"
			disabled={saving}
			class="rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-40 cursor-pointer"
		>
			{saving ? 'Saving...' : 'Finish & View My Stack'}
		</button>
	</div>
</form>
