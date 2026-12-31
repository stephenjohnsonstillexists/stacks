<script lang="ts">
	import { onMount } from 'svelte';
	import { EASE_OUT_EXPO } from '$lib/motion/bezier';

	interface Spark {
		x: number;
		y: number;
		angle: number;
		startTime: number;
		color: string;
	}

	let canvas: HTMLCanvasElement | undefined = $state();

	onMount(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		if (!canvas) return;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const sparks: Spark[] = [];
		let rafId = 0;

		function resize() {
			if (!canvas) return;
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			canvas.width = window.innerWidth * dpr;
			canvas.height = window.innerHeight * dpr;
			canvas.style.width = `${window.innerWidth}px`;
			canvas.style.height = `${window.innerHeight}px`;
			ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
		}

		resize();
		window.addEventListener('resize', resize, { passive: true });

		const DURATION = 360;
		const SPARK_COUNT = 7;
		const MAX_DIST = 18;
		const SPARK_LEN = 7;

		function render(now: number) {
			if (!canvas || !ctx) return;
			ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

			for (let i = sparks.length - 1; i >= 0; i--) {
				const s = sparks[i];
				const elapsed = now - s.startTime;
				if (elapsed >= DURATION) {
					sparks.splice(i, 1);
					continue;
				}
				const t = elapsed / DURATION;
				const eased = EASE_OUT_EXPO(t);
				const dist = eased * MAX_DIST;
				const len = SPARK_LEN * (1 - eased);

				const x1 = s.x + Math.cos(s.angle) * dist;
				const y1 = s.y + Math.sin(s.angle) * dist;
				const x2 = s.x + Math.cos(s.angle) * (dist + len);
				const y2 = s.y + Math.sin(s.angle) * (dist + len);

				ctx.strokeStyle = s.color;
				ctx.globalAlpha = Math.max(0, (1 - t) * 0.72);
				ctx.lineWidth = 1.5;
				ctx.lineCap = 'round';
				ctx.beginPath();
				ctx.moveTo(x1, y1);
				ctx.lineTo(x2, y2);
				ctx.stroke();
			}

			if (sparks.length > 0) {
				rafId = requestAnimationFrame(render);
			} else {
				rafId = 0;
			}
		}

		function onPointerDown(e: PointerEvent) {
			const target = e.target as HTMLElement | null;
			const interactive = target?.closest('button, a[data-spark]');
			if (!interactive) return;

			const accent =
				getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() ||
				'#fe8019';
			const now = performance.now();
			for (let i = 0; i < SPARK_COUNT; i++) {
				sparks.push({
					x: e.clientX,
					y: e.clientY,
					angle: (Math.PI * 2 * i) / SPARK_COUNT + (Math.random() - 0.5) * 0.2,
					startTime: now,
					color: accent
				});
			}
			if (!rafId) {
				rafId = requestAnimationFrame(render);
			}
		}

		window.addEventListener('pointerdown', onPointerDown, { passive: true });

		return () => {
			window.removeEventListener('resize', resize);
			window.removeEventListener('pointerdown', onPointerDown);
			if (rafId) cancelAnimationFrame(rafId);
		};
	});
</script>

<canvas
	bind:this={canvas}
	aria-hidden="true"
	class="pointer-events-none fixed inset-0 z-[60]"
></canvas>
