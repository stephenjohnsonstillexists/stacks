<script lang="ts">
	import ThemeStudio from '$lib/components/ThemeStudio.svelte';
</script>

<div class="mb-6">
	<h1 class="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">Theme Studio</h1>
	<p class="mt-1 text-sm text-[var(--text-secondary)]">
		Make Stacks look and feel exactly how you want, from clean minimal dark to feral neon or custom CSS.
	</p>
</div>

<div class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
	<ThemeStudio embedded />
</div>
