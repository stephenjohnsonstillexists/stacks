<script lang="ts">
	interface Props {
		name: string;
		image?: string | null;
		size?: 'xs' | 'sm' | 'md' | 'lg';
	}

	let { name, image = null, size = 'sm' }: Props = $props();

	const palettes = [
		'bg-indigo-500/20 text-indigo-300 border-indigo-400/30',
		'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
		'bg-amber-500/20 text-amber-300 border-amber-400/30',
		'bg-rose-500/20 text-rose-300 border-rose-400/30',
		'bg-cyan-500/20 text-cyan-300 border-cyan-400/30',
		'bg-violet-500/20 text-violet-300 border-violet-400/30'
	];

	let colorClass = $derived.by(() => {
		let hash = 0;
		for (let i = 0; i < name.length; i++) {
			hash = (hash * 31 + name.charCodeAt(i)) % palettes.length;
		}
		return palettes[Math.abs(hash) % palettes.length];
	});

	let initials = $derived(
		name
			.trim()
			.split(/\s+/)
			.slice(0, 2)
			.map((part) => part[0]?.toUpperCase() ?? '')
			.join('') || 'S'
	);

	let sizeClass = $derived(
		size === 'xs'
			? 'h-5 w-5 text-[10px]'
			: size === 'md'
				? 'h-8 w-8 text-xs'
				: size === 'lg'
					? 'h-9 w-9 text-xs'
					: 'h-6 w-6 text-[10px]'
	);
</script>

{#if image}
	<img
		src={image}
		alt={name}
		class="shrink-0 rounded-full object-cover ring-1 ring-[var(--border-subtle)] {sizeClass}"
	/>
{:else}
	<span
		aria-hidden="true"
		class="inline-flex shrink-0 items-center justify-center rounded-full border font-semibold {colorClass} {sizeClass}"
	>
		{initials}
	</span>
{/if}
