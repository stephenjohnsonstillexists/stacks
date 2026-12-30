<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let name = $state('');
	let tagline = $state('');
	let description = $state('');
	let sourceUrl = $state('');
	let creatorName = $state('');
	let creatorUrl = $state('');
	let substackOverride = $state<string | null>(null);
	let license = $state('');
	let tags = $state('');
	let hardwareNotes = $state('');
	let installRecommended = $state('');
	let submitting = $state(false);
	let errorMessage = $state('');
	let prefilledFromQuery = $state(false);

	$effect(() => {
		if (prefilledFromQuery) return;
		prefilledFromQuery = true;
		const sharedUrl = page.url.searchParams.get('url')?.trim();
		if (sharedUrl && !sourceUrl) {
			sourceUrl = sharedUrl;
		}
	});

	let substackId = $derived(substackOverride ?? data.substacks[0]?.id ?? '');

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = '';
		submitting = true;

		try {
			const res = await fetch('/api/projects', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name,
					tagline,
					description,
					sourceUrl,
					creatorName,
					creatorUrl,
					substackId,
					license,
					tags,
					hardwareNotes,
					installRecommended
				})
			});
			const payload = await res.json();
			if (!res.ok) {
				errorMessage = payload.error ?? 'Could not submit project.';
				return;
			}
			await goto(`/projects/${payload.slug}`);
		} catch {
			errorMessage = 'Network error while submitting.';
		} finally {
			submitting = false;
		}
	}
</script>

<div class="mx-auto max-w-2xl">
	<div class="mb-6">
		<h1 class="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
			Drop a Find to the People Feed
		</h1>
		<p class="mt-1 text-sm text-[var(--text-secondary)]">
			Always link directly to the original source and credit the builder. Good finds boost your trust score.
		</p>
	</div>

	<form
		onsubmit={handleSubmit}
		class="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
	>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<div>
				<label for="proj-name" class="block text-xs font-medium text-[var(--text-secondary)]">
					Project Name *
				</label>
				<input
					id="proj-name"
					type="text"
					required
					bind:value={name}
					placeholder="e.g. Tailremote"
					class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
				/>
			</div>

			<div>
				<label for="proj-substack" class="block text-xs font-medium text-[var(--text-secondary)]">
					Substack *
				</label>
				<select
					id="proj-substack"
					value={substackId}
					onchange={(e) => (substackOverride = e.currentTarget.value)}
					class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
				>
					{#each data.substacks as sub}
						<option value={sub.id}>{sub.name}</option>
					{/each}
				</select>
			</div>
		</div>

		<div>
			<label for="proj-tagline" class="block text-xs font-medium text-[var(--text-secondary)]">
				Why it&apos;s cool (one punchy sentence) *
			</label>
			<input
				id="proj-tagline"
				type="text"
				required
				bind:value={tagline}
				placeholder="Tiny 0.5 MB native remote desktop host that flies over Tailscale."
				class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
			/>
		</div>

		<div>
			<label for="proj-source" class="block text-xs font-medium text-[var(--text-secondary)]">
				Original Source URL (GitHub / official site) *
			</label>
			<input
				id="proj-source"
				type="url"
				required
				bind:value={sourceUrl}
				placeholder="https://github.com/owner/repo"
				class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm font-mono text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
			/>
		</div>

		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<div>
				<label for="proj-creator" class="block text-xs font-medium text-[var(--text-secondary)]">
					Creator / Author Name *
				</label>
				<input
					id="proj-creator"
					type="text"
					required
					bind:value={creatorName}
					placeholder="@author or Org"
					class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
				/>
			</div>

			<div>
				<label for="proj-creator-url" class="block text-xs font-medium text-[var(--text-secondary)]">
					Creator Profile URL (optional)
				</label>
				<input
					id="proj-creator-url"
					type="url"
					bind:value={creatorUrl}
					placeholder="https://github.com/author"
					class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm font-mono text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
				/>
			</div>
		</div>

		<div>
			<label for="proj-desc" class="block text-xs font-medium text-[var(--text-secondary)]">
				Full Details (optional)
			</label>
			<textarea
				id="proj-desc"
				rows={3}
				bind:value={description}
				placeholder="What makes it better than existing tools, gotchas, or real-world impressions..."
				class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
			></textarea>
		</div>

		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<div>
				<label for="proj-tags" class="block text-xs font-medium text-[var(--text-secondary)]">
					Tags (comma-separated)
				</label>
				<input
					id="proj-tags"
					type="text"
					bind:value={tags}
					placeholder="rust, local-first, wayland, mcp"
					class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
				/>
			</div>

			<div>
				<label for="proj-license" class="block text-xs font-medium text-[var(--text-secondary)]">
					License
				</label>
				<input
					id="proj-license"
					type="text"
					bind:value={license}
					placeholder="MIT, Apache-2.0, AGPL-3.0"
					class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
				/>
			</div>
		</div>

		<div>
			<label for="proj-hw" class="block text-xs font-medium text-[var(--text-secondary)]">
				Hardware Notes (optional)
			</label>
			<input
				id="proj-hw"
				type="text"
				bind:value={hardwareNotes}
				placeholder="e.g. Runs in <20 MB RAM on Linux/macOS/ARM64"
				class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
			/>
		</div>

		<div>
			<label for="proj-install" class="block text-xs font-medium text-[var(--text-secondary)]">
				Auditable Install Snippet (Docker Compose / CLI command, optional)
			</label>
			<textarea
				id="proj-install"
				rows={3}
				bind:value={installRecommended}
				placeholder="docker compose up -d ..."
				class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-2.5 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
			></textarea>
		</div>

		{#if errorMessage}
			<p class="rounded-[var(--radius-sm)] border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300" role="alert">
				{errorMessage}
			</p>
		{/if}

		<div class="flex items-center justify-end gap-3 pt-2">
			<a
				href="/"
				class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3.5 py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
			>
				Cancel
			</a>
			<button
				type="submit"
				disabled={submitting}
				class="rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
			>
				{submitting ? 'Publishing...' : 'Publish to People Feed'}
			</button>
		</div>
	</form>
</div>
