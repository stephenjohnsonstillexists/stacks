<script lang="ts">
	interface Props {
		size?: number;
	}

	let { size = 28 }: Props = $props();
</script>

<svg
	xmlns="http://www.w3.org/2000/svg"
	viewBox="0 0 64 88"
	width={Math.round(size * 0.75)}
	height={size}
	fill="none"
	aria-hidden="true"
	class="shrink-0"
>
	<defs>
		<mask id="stacks-cool-s-mask">
			<rect width="64" height="88" fill="white" />
			<path
				d="M32 19 L32 37 L46 47"
				stroke="black"
				stroke-width="5.4"
				stroke-linecap="butt"
				stroke-linejoin="miter"
				fill="none"
			/>
			<path
				d="M32 69 L32 51 L18 41"
				stroke="black"
				stroke-width="5.4"
				stroke-linecap="butt"
				stroke-linejoin="miter"
				fill="none"
			/>
		</mask>
	</defs>
	<polygon
		points="32,2 54,20 54,38 43,44 54,50 54,68 32,86 10,68 10,50 21,44 10,38 10,20"
		fill="currentColor"
		mask="url(#stacks-cool-s-mask)"
	/>
</svg>
