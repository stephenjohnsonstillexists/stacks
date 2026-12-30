<script lang="ts">
	import PlatformIcons from '$lib/components/PlatformIcons.svelte';

	export interface AlternativeRow {
		id: string;
		reason: string;
		upvotes: number;
		altId: string;
		altSlug: string;
		altName: string;
		altTagline: string;
		altLicense: string | null;
		altPlatforms: string[];
	}

	interface CandidateTool {
		id: string;
		slug: string;
		name: string;
		creatorName: string;
	}

	interface Props {
		projectId: string;
		projectName: string;
		initialAlternatives: AlternativeRow[];
		allTools: CandidateTool[];
		isSignedIn: boolean;
	}

	let { projectId, projectName, initialAlternatives, allTools, isSignedIn }: Props = $props();

	let addedAlts = $state<AlternativeRow[]>([]);
	let upvoteDeltas = $state<Record<string, number>>({});
	let votedIds = $state<Record<string, boolean>>({});
	let suggestOpen = $state(false);
	let selectedToolId = $state('');
	let reasonText = $state('');
	let submitting = $state(false);
	let errorMsg = $state('');

	let allAlternatives = $derived.by(() => {
		const combined = [...initialAlternatives, ...addedAlts];
		return combined
			.map((a) => ({
				...a,
				displayUpvotes: a.upvotes + (upvoteDeltas[a.id] ?? 0)
			}))
			.sort((a, b) => b.displayUpvotes - a.displayUpvotes);
	});

	let availableCandidates = $derived.by(() => {
		const used = new Set([projectId, ...allAlternatives.map((a) => a.altId)]);
		return allTools.filter((t) => !used.has(t.id));
	});

	async function upvoteAlt(altId: string) {
		if (!isSignedIn) {
			errorMsg = 'Sign in to upvote alternatives.';
			return;
		}
		if (votedIds[altId]) return;
		votedIds = { ...votedIds, [altId]: true };
		upvoteDeltas = { ...upvoteDeltas, [altId]: (upvoteDeltas[altId] ?? 0) + 1 };

		try {
			const res = await fetch(`/api/alternatives/${encodeURIComponent(altId)}/vote`, {
				method: 'POST'
			});
			if (!res.ok) {
				votedIds = { ...votedIds, [altId]: false };
				upvoteDeltas = { ...upvoteDeltas, [altId]: Math.max(0, (upvoteDeltas[altId] ?? 1) - 1) };
			}
		} catch {
			votedIds = { ...votedIds, [altId]: false };
			upvoteDeltas = { ...upvoteDeltas, [altId]: Math.max(0, (upvoteDeltas[altId] ?? 1) - 1) };
		}
	}

	async function submitSuggestion(event: SubmitEvent) {
		event.preventDefault();
		errorMsg = '';
		const altId = selectedToolId || availableCandidates[0]?.id || '';
		if (!altId) return;

		submitting = true;
		try {
			const res = await fetch('/api/alternatives', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					projectId,
					alternativeProjectId: altId,
					reason: reasonText.trim()
				})
			});
			const payload = await res.json();
			if (!res.ok) {
				errorMsg = payload.error ?? 'Could not add alternative.';
				return;
			}
			addedAlts = [...addedAlts, payload.alternative];
			reasonText = '';
			selectedToolId = '';
			suggestOpen = false;
		} catch {
			errorMsg = 'Network error while saving alternative.';
		} finally {
			submitting = false;
		}
	}
</script>

<section id="alternatives" class="mt-3.5 border-t border-[var(--border-subtle)] pt-3">
	<div class="flex flex-wrap items-center justify-between gap-2">
		<h2 class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
			Alternatives to {projectName} ({allAlternatives.length})
		</h2>
		<div class="flex items-center gap-2">
			<a
				href="/alternatives?q={encodeURIComponent(projectName)}"
				class="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
			>
				Compare All -&gt;
			</a>
			<button
				type="button"
				onclick={() => {
					errorMsg = '';
					suggestOpen = !suggestOpen;
				}}
				class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] cursor-pointer"
			>
				{suggestOpen ? 'Close' : '+ Suggest Alternative'}
			</button>
		</div>
	</div>

	{#if suggestOpen}
		<div class="mt-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3">
			{#if !isSignedIn}
				<p class="text-xs text-[var(--text-secondary)]">
					<a href="/auth" class="text-[var(--accent)] underline">Sign in</a> to suggest an alternative.
				</p>
			{:else if availableCandidates.length === 0}
				<p class="text-xs text-[var(--text-muted)]">All catalog tools are already linked.</p>
			{:else}
				<form onsubmit={submitSuggestion} class="space-y-2">
					<div class="grid grid-cols-1 gap-2 sm:grid-cols-[180px_1fr]">
						<select
							aria-label="Choose alternative tool"
							value={selectedToolId || availableCandidates[0]?.id}
							onchange={(e) => (selectedToolId = e.currentTarget.value)}
							class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
						>
							{#each availableCandidates as cand}
								<option value={cand.id}>{cand.name}</option>
							{/each}
						</select>
						<input
							type="text"
							required
							minlength={8}
							maxlength={220}
							bind:value={reasonText}
							placeholder="Why switch? (e.g. Pure Rust, 10x lower RAM, no Electron)"
							class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
						/>
					</div>
					<div class="flex justify-end">
						<button
							type="submit"
							disabled={submitting}
							class="rounded-[var(--radius-sm)] bg-[var(--accent)] px-3 py-1 text-[11px] font-semibold text-white hover:opacity-90 disabled:opacity-40 cursor-pointer"
						>
							{submitting ? 'Saving...' : 'Add Alternative'}
						</button>
					</div>
				</form>
			{/if}
		</div>
	{/if}

	{#if errorMsg}
		<p class="mt-2 text-[11px] text-rose-400" role="alert">{errorMsg}</p>
	{/if}

	{#if allAlternatives.length > 0}
		<div class="mt-2 divide-y divide-[var(--border-subtle)] rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)]">
			{#each allAlternatives as alt}
				<div class="flex items-start gap-2.5 px-3 py-2">
					<button
						type="button"
						onclick={() => upvoteAlt(alt.id)}
						title="Upvote this alternative match"
						aria-label="Upvote {alt.altName} as alternative"
						class="mt-0.5 flex shrink-0 flex-col items-center rounded-[var(--radius-sm)] border px-1.5 py-0.5 font-mono text-[10px] transition-colors cursor-pointer {votedIds[alt.id]
							? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
							: 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]'}"
					>
						<span>^</span>
						<span>{alt.displayUpvotes}</span>
					</button>

					<div class="min-w-0 flex-1">
						<div class="flex flex-wrap items-center gap-1.5">
							<a
								href="/projects/{alt.altSlug}"
								class="text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
							>
								{alt.altName}
							</a>
							{#if alt.altPlatforms.length > 0}
								<PlatformIcons platforms={alt.altPlatforms} size="sm" />
							{/if}
							{#if alt.altLicense}
								<span class="font-mono text-[10px] text-[var(--text-muted)]">{alt.altLicense}</span>
							{/if}
						</div>
						<p class="mt-0.5 text-[11px] leading-snug text-[var(--text-secondary)]">
							{alt.reason}
						</p>
					</div>
				</div>
			{/each}
		</div>
	{:else}
		<p class="mt-2 text-[11px] text-[var(--text-muted)]">
			No alternatives linked yet. Know a better or lighter swap? Suggest one above.
		</p>
	{/if}
</section>
