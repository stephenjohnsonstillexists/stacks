import { describe, expect, it } from 'vitest';
import {
	DEFAULT_LOOK,
	THEME_PRESETS,
	lookToCssVars,
	parseLookJson
} from './presets';

describe('Stacks theme engine', () => {
	it('provides 10 diverse dark, bold, and light presets with complete tokens', () => {
		expect(THEME_PRESETS.length).toBe(10);
		expect(THEME_PRESETS.filter((p) => p.category === 'dark').length).toBe(5);
		expect(THEME_PRESETS.filter((p) => p.category === 'bold').length).toBe(2);
		expect(THEME_PRESETS.filter((p) => p.category === 'light').length).toBe(3);
		expect(THEME_PRESETS.some((p) => p.id === 'matrix-crt')).toBe(true);
		expect(THEME_PRESETS.some((p) => p.id === 'warm-ivory')).toBe(true);
	});

	it('parses valid shareable Look JSON and falls back cleanly on bad fields', () => {
		const valid = parseLookJson(
			JSON.stringify({
				version: 1,
				presetId: 'tokyo-night',
				accentOverride: '#00f0b5',
				density: 'compact',
				radius: 'sharp',
				font: 'mono',
				customCss: 'body { letter-spacing: 0.01em; }'
			})
		);
		expect(valid?.presetId).toBe('tokyo-night');
		expect(valid?.accentOverride).toBe('#00f0b5');
		expect(valid?.density).toBe('compact');
		expect(valid?.radius).toBe('sharp');
		expect(valid?.font).toBe('mono');

		const invalidHex = parseLookJson(
			JSON.stringify({ presetId: 'nonexistent', accentOverride: 'not-a-hex' })
		);
		expect(invalidHex?.presetId).toBe(DEFAULT_LOOK.presetId);
		expect(invalidHex?.accentOverride).toBeNull();

		expect(parseLookJson('{broken json')).toBeNull();
	});

	it('maps Look settings to CSS variables including accent override and radius', () => {
		const vars = lookToCssVars({
			...DEFAULT_LOOK,
			presetId: 'gruvbox-dark',
			accentOverride: '#ff2e97',
			radius: 'sharp'
		});
		expect(vars['--bg-base']).toBe('#1d2021');
		expect(vars['--accent']).toBe('#ff2e97');
		expect(vars['--radius-sm']).toBe('0px');
	});
});
