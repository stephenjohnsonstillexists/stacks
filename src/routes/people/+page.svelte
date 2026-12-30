<script lang="ts">
	import AvatarBadge from '$lib/components/AvatarBadge.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let query = $state('');

	let filtered = $derived(
		data.profiles.filter((p) => {
			if (!query.trim()) return true;
			const q = query.toLowerCase();
			return (
				p.name.toLowerCase().includes(q) ||
				(p.username?.toLowerCase().includes(q) ?? false) ||
				(p.bio?.toLowerCase().includes(q) ?? false)
			);
		})
	);
</script>

<section class="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
	<div>
		<h1 class="text-2xl font-semibold tracking-tight">Public Stacks Directory</h1>
		<p class="mt-1 text-sm text-[var(--text-secondary)]">
			Explore what real developers, homelabbers, and builders actually run in production.
		</p>
	</div>

	<div class="w-full sm:w-72">
		<label for="people-search" class="sr-only">Filter public stacks</label>
		<input
			id="people-search"
			type="search"
			bind:value={query}
			placeholder="Filter builders or setups..."
			class="w-full rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
		/>
	</div>
</section>

{#if filtered.length === 0}
	<div class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
		No public Stacks match that filter yet.
	</div>
{:else}
	<div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
		{#each filtered as person}
			<a
				href={person.username ? `/u/${person.username}` : '#'}
				class="block rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)]"
			>
				<div class="flex items-center justify-between gap-2">
					<div class="flex items-center gap-2.5 min-w-0">
						<AvatarBadge name={person.name} image={person.image} size="md" />
						<div class="min-w-0">
							<h2 class="truncate text-sm font-semibold text-[var(--text-primary)]">{person.name}</h2>
							{#if person.username}
								<p class="truncate font-mono text-[11px] text-[var(--text-muted)]">@{person.username}</p>
							{/if}
						</div>
					</div>
					<span class="shrink-0 rounded bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] font-mono text-[var(--text-secondary)]">
						{person.entryCount}
					</span>
				</div>
				{#if person.bio}
					<p class="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">{person.bio}</p>
				{/if}
			</a>
		{/each}
	</div>
{/if}
