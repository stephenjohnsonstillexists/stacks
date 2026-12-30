<script lang="ts">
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
					<h2 class="text-base font-semibold text-[var(--text-primary)]">{person.name}</h2>
					<span class="rounded bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] font-mono text-[var(--text-secondary)]">
						{person.entryCount} item{person.entryCount === 1 ? '' : 's'}
					</span>
				</div>
				{#if person.username}
					<p class="mt-0.5 font-mono text-xs text-[var(--text-muted)]">@{person.username}</p>
				{/if}
				{#if person.bio}
					<p class="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">{person.bio}</p>
				{/if}
			</a>
		{/each}
	</div>
{/if}
