<script lang="ts">
	import { browser } from '$app/environment';
	import { EASE_OUT_EXPO } from '$lib/motion/bezier';

	interface Props {
		value: number;
		duration?: number;
		class?: string;
	}

	let { value, duration = 380, class: className = '' }: Props = $props();

	let display = $state(0);
	let initialized = false;
	let rafId = 0;

	$effect(() => {
		const target = value;
		if (!browser || !initialized) {
			display = target;
			initialized = true;
			return;
		}

		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduced) {
			display = target;
			return;
		}

		const startVal = display;
		const delta = target - startVal;
		if (delta === 0) return;

		const startTime = performance.now();
		if (rafId) cancelAnimationFrame(rafId);

		function tick(now: number) {
			const progress = Math.min(1, (now - startTime) / duration);
			const eased = EASE_OUT_EXPO(progress);
			display = Math.round(startVal + delta * eased);
			if (progress < 1) {
				rafId = requestAnimationFrame(tick);
			} else {
				display = target;
				rafId = 0;
			}
		}

		rafId = requestAnimationFrame(tick);
		return () => {
			if (rafId) cancelAnimationFrame(rafId);
		};
	});
</script>

<span class="tabular-nums {className}">{display.toLocaleString()}</span>
