/**
 * Pure TypeScript cubic-bezier easing solver inspired by gre/bezier-easing.
 * Uses Newton-Raphson iteration with binary subdivision fallback for accurate 60/120fps motion.
 */
const NEWTON_ITERATIONS = 4;
const NEWTON_MIN_SLOPE = 0.001;
const SUBDIVISION_PRECISION = 0.0000001;
const SUBDIVISION_MAX_ITERATIONS = 10;

function calcA(a1: number, a2: number): number {
	return 1.0 - 3.0 * a2 + 3.0 * a1;
}
function calcB(a1: number, a2: number): number {
	return 3.0 * a2 - 6.0 * a1;
}
function calcC(a1: number): number {
	return 3.0 * a1;
}

function calcBezier(t: number, a1: number, a2: number): number {
	return ((calcA(a1, a2) * t + calcB(a1, a2)) * t + calcC(a1)) * t;
}

function getSlope(t: number, a1: number, a2: number): number {
	return 3.0 * calcA(a1, a2) * t * t + 2.0 * calcB(a1, a2) * t + calcC(a1);
}

export type EasingFunction = (x: number) => number;

export function bezier(mX1: number, mY1: number, mX2: number, mY2: number): EasingFunction {
	if (mX1 === mY1 && mX2 === mY2) {
		return (x: number) => x;
	}

	function getTForX(aX: number): number {
		let guessT = aX;
		for (let i = 0; i < NEWTON_ITERATIONS; i++) {
			const currentSlope = getSlope(guessT, mX1, mX2);
			if (currentSlope === 0) return guessT;
			const currentX = calcBezier(guessT, mX1, mX2) - aX;
			guessT -= currentX / currentSlope;
		}
		if (Math.abs(calcBezier(guessT, mX1, mX2) - aX) < SUBDIVISION_PRECISION) {
			return guessT;
		}
		let aA = 0;
		let aB = 1;
		let t = aX;
		for (let i = 0; i < SUBDIVISION_MAX_ITERATIONS; i++) {
			const currentX = calcBezier(t, mX1, mX2) - aX;
			if (Math.abs(currentX) < SUBDIVISION_PRECISION) break;
			if (currentX > 0) aB = t;
			else aA = t;
			t = aA + (aB - aA) * 0.5;
		}
		return t;
	}

	return (x: number) => {
		if (x <= 0) return 0;
		if (x >= 1) return 1;
		const slope = getSlope(x, mX1, mX2);
		const t = slope >= NEWTON_MIN_SLOPE ? getTForX(x) : getTForX(x);
		return calcBezier(t, mY1, mY2);
	};
}

/** 2027-grade curated easing curves */
export const EASE_OUT_EXPO = bezier(0.16, 1, 0.3, 1);
export const EASE_LIQUID = bezier(0.22, 1, 0.36, 1);
export const EASE_SNAPPY = bezier(0.2, 0.9, 0.25, 1.04);
