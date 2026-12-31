<script lang="ts">
	import { browser } from '$app/environment';
	import { invalidateAll } from '$app/navigation';
	import { onMount } from 'svelte';
	import AvatarBadge from '$lib/components/AvatarBadge.svelte';
	import TwoFactorSettings from '$lib/components/TwoFactorSettings.svelte';
	import type { UsageStatus } from '$lib/server/my-stack';
	import type { StackVisibility } from '$lib/server/profiles';
	import type { PageData } from './$types';

	const ORDER_STORAGE_KEY = 'stacks:my-stack-order:v1';

	let { data }: { data: PageData } = $props();

	let nameOverride = $state<string | null>(null);
	let usernameOverride = $state<string | null>(null);
	let bioOverride = $state<string | null>(null);
	let hardwareOverride = $state<string | null>(null);
	let visibilityOverride = $state<StackVisibility | null>(null);

	let name = $derived(nameOverride ?? data.profileUser.name);
	let username = $derived(usernameOverride ?? data.profileUser.username ?? '');
	let bio = $derived(bioOverride ?? data.profileUser.bio ?? '');
	let hardwareProfile = $derived(hardwareOverride ?? data.profileUser.hardwareProfile ?? '');
	let stackVisibility = $derived(visibilityOverride ?? data.profileUser.stackVisibility);

	let savingProfile = $state(false);
	let uploadingAvatar = $state(false);
	let profileMessage = $state('');
	let profileError = $state('');
	let busyEntryId = $state<string | null>(null);

	let projectOrder = $state<string[]>([]);
	let dragProjectId = $state<string | null>(null);
	let overProjectId = $state<string | null>(null);

	onMount(() => {
		if (!browser) return;
		try {
			const raw = localStorage.getItem(ORDER_STORAGE_KEY);
			if (raw) {
				const parsed = JSON.parse(raw);
				if (Array.isArray(parsed)) projectOrder = parsed;
			}
		} catch {
			// ignore storage errors
		}
	});

	let orderedProjects = $derived.by(() => {
		const list = [...data.entries.projects];
		if (projectOrder.length === 0) return list;
		const rank = new Map(projectOrder.map((id, idx) => [id, idx]));
		return list.sort((a, b) => {
			const ra = rank.get(a.entryId) ?? Number.MAX_SAFE_INTEGER;
			const rb = rank.get(b.entryId) ?? Number.MAX_SAFE_INTEGER;
			return ra - rb;
		});
	});

	function persistProjectOrder(ids: string[]) {
		projectOrder = ids;
		if (browser) {
			try {
				localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(ids));
			} catch {
				// ignore storage errors
			}
		}
	}

	function moveProject(fromId: string, toId: string) {
		const ids = orderedProjects.map((p) => p.entryId);
		const fromIdx = ids.indexOf(fromId);
		const toIdx = ids.indexOf(toId);
		if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return;
		const [moved] = ids.splice(fromIdx, 1);
		ids.splice(toIdx, 0, moved);
		persistProjectOrder(ids);
	}

	async function handleAvatarUpload(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		uploadingAvatar = true;
		profileError = '';
		try {
			const formData = new FormData();
			formData.append('file', file);
			const res = await fetch('/api/profile/avatar', { method: 'POST', body: formData });
			const payload = await res.json();
			if (!res.ok) {
				profileError = payload.error ?? 'Could not upload avatar.';
				return;
			}
			profileMessage = 'Avatar updated.';
			await invalidateAll();
		} catch {
			profileError = 'Network error while uploading avatar.';
		} finally {
			uploadingAvatar = false;
			input.value = '';
		}
	}

	async function saveProfile(event: SubmitEvent) {
		event.preventDefault();
		savingProfile = true;
		profileMessage = '';
		profileError = '';

		try {
			const res = await fetch('/api/profile', {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name,
					username: username.trim() || null,
					bio: bio.trim() || null,
					hardwareProfile: hardwareProfile.trim() || null,
					stackVisibility
				})
			});
			const payload = await res.json();
			if (!res.ok) {
				profileError = payload.error ?? 'Could not save profile.';
				return;
			}
			profileMessage = 'Saved profile settings.';
			await invalidateAll();
		} catch {
			profileError = 'Network error while saving profile.';
		} finally {
			savingProfile = false;
		}
	}

	async function updateEntryStatus(
		entryId: string,
		targetType: 'project' | 'stack',
		targetId: string,
		usageStatus: UsageStatus,
		notes: string | null
	) {
		busyEntryId = entryId;
		try {
			await fetch('/api/my-stack', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ targetType, targetId, usageStatus, notes })
			});
			await invalidateAll();
		} finally {
			busyEntryId = null;
		}
	}

	async function removeEntry(
		entryId: string,
		targetType: 'project' | 'stack',
		targetId: string
	) {
		busyEntryId = entryId;
		try {
			await fetch('/api/my-stack', {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ targetType, targetId })
			});
			await invalidateAll();
		} finally {
			busyEntryId = null;
		}
	}
</script>

<div class="mb-6 flex flex-wrap items-center justify-between gap-4">
	<div>
		<h1 class="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">My Stack</h1>
		<p class="mt-1 text-sm text-[var(--text-secondary)]">
			Track what you actually run, record notes, and choose whether to share your setup publicly.
		</p>
	</div>

	{#if data.profileUser.username}
		<a
			href="/u/{data.profileUser.username}"
			class="rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
		>
			View Public Page (/u/{data.profileUser.username}) -&gt;
		</a>
	{/if}
</div>

<div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
	<section class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
		<h2 class="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
			Profile &amp; Visibility
		</h2>

		<form onsubmit={saveProfile} class="mt-4 space-y-4">
			<div class="flex items-center gap-3">
				<AvatarBadge name={name} image={data.profileUser.image} size="lg" />
				<label class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] cursor-pointer">
					{uploadingAvatar ? 'Uploading...' : 'Change Photo'}
					<input
						type="file"
						accept="image/jpeg,image/png,image/webp"
						onchange={handleAvatarUpload}
						class="sr-only"
					/>
				</label>
			</div>

			<div>
				<label for="profile-name" class="block text-xs font-medium text-[var(--text-secondary)]">
					Display Name
				</label>
				<input
					id="profile-name"
					type="text"
					value={name}
					oninput={(e) => (nameOverride = e.currentTarget.value)}
					class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
				/>
			</div>

			<div>
				<label for="profile-username" class="block text-xs font-medium text-[var(--text-secondary)]">
					Handle (your /u/handle link)
				</label>
				<input
					id="profile-username"
					type="text"
					value={username}
					oninput={(e) => (usernameOverride = e.currentTarget.value)}
					placeholder="yourhandle"
					class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm font-mono text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
				/>
			</div>

			<div>
				<label for="profile-visibility" class="block text-xs font-medium text-[var(--text-secondary)]">
					Stack Visibility
				</label>
				<select
					id="profile-visibility"
					value={stackVisibility}
					onchange={(e) => (visibilityOverride = e.currentTarget.value as StackVisibility)}
					class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
				>
					<option value="public">Public (listed in People directory)</option>
					<option value="unlisted">Unlisted (only via direct link)</option>
					<option value="private">Private (only visible to you)</option>
				</select>
			</div>

			<div>
				<label for="profile-bio" class="block text-xs font-medium text-[var(--text-secondary)]">
					Bio
				</label>
				<textarea
					id="profile-bio"
					rows={3}
					value={bio}
					oninput={(e) => (bioOverride = e.currentTarget.value)}
					placeholder="What you build, host, or tinker with..."
					class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
				></textarea>
			</div>

			<div>
				<label for="profile-hw" class="block text-xs font-medium text-[var(--text-secondary)]">
					Hardware Profile (plain text or JSON)
				</label>
				<textarea
					id="profile-hw"
					rows={2}
					value={hardwareProfile}
					oninput={(e) => (hardwareOverride = e.currentTarget.value)}
					placeholder="e.g. Omarchy Linux, Synology DS218+, Intel Arc"
					class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-2.5 text-xs font-mono text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
				></textarea>
			</div>

			{#if profileError}
				<p class="text-xs text-rose-400" role="alert">{profileError}</p>
			{/if}
			{#if profileMessage}
				<p class="text-xs text-emerald-400" role="status">{profileMessage}</p>
			{/if}

			<button
				type="submit"
				disabled={savingProfile}
				class="w-full rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
			>
				{savingProfile ? 'Saving...' : 'Save Profile Settings'}
			</button>
		</form>

		<TwoFactorSettings enabled={Boolean(data.profileUser.twoFactorEnabled)} />
	</section>

	<div class="space-y-6 lg:col-span-2">
		<section class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
			<h2 class="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				Saved Purpose-Built Stacks ({data.entries.stacks.length})
			</h2>
			{#if data.entries.stacks.length === 0}
				<p class="mt-3 text-xs text-[var(--text-muted)]">
					No purpose-built Stacks saved yet. Browse <a href="/" class="text-[var(--accent)] underline">Discover</a> and click "+ Add to My Stack".
				</p>
			{:else}
				<div class="mt-4 space-y-3">
					{#each data.entries.stacks as item}
						<div class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
							<div class="flex flex-wrap items-center justify-between gap-2">
								<a href="/stacks/{item.slug}" class="text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]">
									{item.name}
								</a>
								<div class="flex items-center gap-2">
									<select
										aria-label="Status for {item.name}"
										value={item.usageStatus}
										disabled={busyEntryId === item.entryId}
										onchange={(e) =>
											updateEntryStatus(
												item.entryId,
												'stack',
												item.stackId,
												e.currentTarget.value as UsageStatus,
												item.notes
											)}
										class="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-primary)]"
									>
										<option value="running">Running</option>
										<option value="trying">Trying</option>
										<option value="saved">Saved</option>
										<option value="retired">Retired</option>
									</select>
									<button
										type="button"
										disabled={busyEntryId === item.entryId}
										onclick={() => removeEntry(item.entryId, 'stack', item.stackId)}
										class="rounded border border-[var(--border-subtle)] px-2 py-1 text-xs text-[var(--text-muted)] hover:border-rose-500/50 hover:text-rose-300 cursor-pointer"
									>
										Remove
									</button>
								</div>
							</div>
							<p class="mt-1 text-xs text-[var(--text-secondary)]">{item.purpose}</p>
						</div>
					{/each}
				</div>
			{/if}
		</section>

		<section class="stacks-gloss-card rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
			<div class="flex items-center justify-between gap-2">
				<h2 class="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
					Saved Projects ({orderedProjects.length})
				</h2>
				{#if orderedProjects.length > 1}
					<span class="text-[10px] font-mono text-[var(--text-muted)]">Drag to reorder</span>
				{/if}
			</div>
			{#if orderedProjects.length === 0}
				<p class="mt-3 text-xs text-[var(--text-muted)]">
					No individual tools saved yet. Click "+ Add to My Stack" on any Project page.
				</p>
			{:else}
				<div class="mt-4 space-y-3" role="list">
					{#each orderedProjects as item}
						<div
							role="listitem"
							draggable="true"
							ondragstart={(e) => {
								dragProjectId = item.entryId;
								if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
							}}
							ondragover={(e) => {
								e.preventDefault();
								overProjectId = item.entryId;
							}}
							ondrop={(e) => {
								e.preventDefault();
								if (dragProjectId && dragProjectId !== item.entryId) {
									moveProject(dragProjectId, item.entryId);
								}
								dragProjectId = null;
								overProjectId = null;
							}}
							ondragend={() => {
								dragProjectId = null;
								overProjectId = null;
							}}
							class="stacks-dnd-item rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4 {dragProjectId === item.entryId
								? 'stacks-dnd-dragging'
								: ''} {overProjectId === item.entryId && dragProjectId !== item.entryId
								? 'stacks-dnd-over'
								: ''}"
						>
							<div class="flex flex-wrap items-center justify-between gap-2">
								<div class="flex items-center gap-2">
									<span
										title="Drag to reorder"
										aria-hidden="true"
										class="cursor-grab select-none font-mono text-xs text-[var(--text-muted)] active:cursor-grabbing"
									>
										::
									</span>
									<a href="/projects/{item.slug}" class="text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]">
										{item.name}
									</a>
								</div>
								<div class="flex items-center gap-2">
									<select
										aria-label="Status for {item.name}"
										value={item.usageStatus}
										disabled={busyEntryId === item.entryId}
										onchange={(e) =>
											updateEntryStatus(
												item.entryId,
												'project',
												item.projectId,
												e.currentTarget.value as UsageStatus,
												item.notes
											)}
										class="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-primary)]"
									>
										<option value="running">Running</option>
										<option value="trying">Trying</option>
										<option value="saved">Saved</option>
										<option value="retired">Retired</option>
									</select>
									<button
										type="button"
										disabled={busyEntryId === item.entryId}
										onclick={() => removeEntry(item.entryId, 'project', item.projectId)}
										class="rounded border border-[var(--border-subtle)] px-2 py-1 text-xs text-[var(--text-muted)] hover:border-rose-500/50 hover:text-rose-300 cursor-pointer"
									>
										Remove
									</button>
								</div>
							</div>
							<p class="mt-1 text-xs text-[var(--text-secondary)]">{item.tagline}</p>
						</div>
					{/each}
				</div>
			{/if}
		</section>
	</div>
</div>
