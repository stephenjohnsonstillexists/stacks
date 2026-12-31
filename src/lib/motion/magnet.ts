/**
 * Svelte 5 attachment inspired by React Bits Magnet:
 * Subtle, restrained magnetic cursor attraction (default 3px max) with smooth spring settle.
 */
export interface MagnetOptions {
	strength?: number;
	disabled?: boolean;
}

export function magnet(options: MagnetOptions = {}) {
	const strength = options.strength ?? 3.5;
	const disabled = options.disabled ?? false;

	return (node: HTMLElement) => {
		if (
			disabled ||
			typeof window === 'undefined' ||
			window.matchMedia('(prefers-reduced-motion: reduce)').matches
		) {
			return;
		}

		function onMove(e: PointerEvent) {
			if (e.pointerType !== 'mouse') return;
			const rect = node.getBoundingClientRect();
			const relX = (e.clientX - rect.left) / rect.width - 0.5;
			const relY = (e.clientY - rect.top) / rect.height - 0.5;
			const tx = (relX * strength * 2).toFixed(2);
			const ty = (relY * strength * 2).toFixed(2);
			node.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
		}

		function onLeave() {
			node.style.transform = '';
		}

		node.addEventListener('pointermove', onMove, { passive: true });
		node.addEventListener('pointerleave', onLeave, { passive: true });

		return () => {
			node.style.transform = '';
			node.removeEventListener('pointermove', onMove);
			node.removeEventListener('pointerleave', onLeave);
		};
	};
}
