export type DensityMode = 'compact' | 'comfortable' | 'spacious';
export type RadiusMode = 'sharp' | 'crisp' | 'rounded' | 'soft';
export type FontMode = 'inter' | 'jakarta' | 'grotesk' | 'mono';
export type ThemeCategory = 'dark' | 'bold' | 'light';

export interface ThemeTokens {
	bgBase: string;
	bgSurface: string;
	bgElevated: string;
	bgRail: string;
	borderSubtle: string;
	borderStrong: string;
	textPrimary: string;
	textSecondary: string;
	textMuted: string;
	accent: string;
	signalRecommend: string;
	signalVisibility: string;
	signalLove: string;
}

export interface ThemePreset {
	id: string;
	name: string;
	tagline: string;
	colorScheme: 'dark' | 'light';
	category: ThemeCategory;
	tokens: ThemeTokens;
}

export interface StacksLook {
	version: 1;
	presetId: string;
	accentOverride: string | null;
	density: DensityMode;
	radius: RadiusMode;
	font: FontMode;
	customCss: string;
}

export const DEFAULT_LOOK: StacksLook = {
	version: 1,
	presetId: 'gruvbox-dark',
	accentOverride: null,
	density: 'comfortable',
	radius: 'crisp',
	font: 'inter',
	customCss: ''
};

// 10 curated, maximally diverse themes
export const THEME_PRESETS: ThemePreset[] = [
	{
		id: 'dark',
		name: 'True Dark',
		tagline: 'Restrained obsidian dark mode',
		colorScheme: 'dark',
		category: 'dark',
		tokens: {
			bgBase: '#0b0c0e',
			bgSurface: '#121418',
			bgElevated: '#1a1d24',
			bgRail: '#10121a',
			borderSubtle: '#252a34',
			borderStrong: '#363d4d',
			textPrimary: '#f1f3f7',
			textSecondary: '#a1a8b8',
			textMuted: '#6e7687',
			accent: '#6366f1',
			signalRecommend: '#22c55e',
			signalVisibility: '#f59e0b',
			signalLove: '#f43f5e'
		}
	},
	{
		id: 'black',
		name: 'Pure Black',
		tagline: 'Zero-glow OLED stealth black',
		colorScheme: 'dark',
		category: 'dark',
		tokens: {
			bgBase: '#000000',
			bgSurface: '#090a0c',
			bgElevated: '#121418',
			bgRail: '#0a0b0f',
			borderSubtle: '#1e222b',
			borderStrong: '#313746',
			textPrimary: '#f5f7fa',
			textSecondary: '#a0a8b8',
			textMuted: '#687082',
			accent: '#818cf8',
			signalRecommend: '#22c55e',
			signalVisibility: '#f59e0b',
			signalLove: '#fb7185'
		}
	},
	{
		id: 'tokyo-night',
		name: 'Tokyo Night',
		tagline: 'Deep midnight indigo with electric blue',
		colorScheme: 'dark',
		category: 'dark',
		tokens: {
			bgBase: '#0f1018',
			bgSurface: '#151724',
			bgElevated: '#1e2236',
			bgRail: '#121420',
			borderSubtle: '#282e47',
			borderStrong: '#3c4569',
			textPrimary: '#d5defc',
			textSecondary: '#9aa8d6',
			textMuted: '#636f9c',
			accent: '#6fa0ff',
			signalRecommend: '#95d65c',
			signalVisibility: '#f0b858',
			signalLove: '#ff6482'
		}
	},
	{
		id: 'gruvbox-dark',
		name: 'Gruvbox Dark',
		tagline: 'Deep warm espresso with rich orange',
		colorScheme: 'dark',
		category: 'dark',
		tokens: {
			bgBase: '#131211',
			bgSurface: '#1c1a18',
			bgElevated: '#262320',
			bgRail: '#171514',
			borderSubtle: '#352f2a',
			borderStrong: '#4d433b',
			textPrimary: '#fbf1c7',
			textSecondary: '#dfcca3',
			textMuted: '#a69378',
			accent: '#ff7a14',
			signalRecommend: '#a9d022',
			signalVisibility: '#ffb81c',
			signalLove: '#ff3b30'
		}
	},
	{
		id: 'nord',
		name: 'Nord',
		tagline: 'Deep arctic slate and frost blue',
		colorScheme: 'dark',
		category: 'dark',
		tokens: {
			bgBase: '#191e27',
			bgSurface: '#212733',
			bgElevated: '#2b3342',
			bgRail: '#1c222d',
			borderSubtle: '#343e50',
			borderStrong: '#47546b',
			textPrimary: '#f2f5fa',
			textSecondary: '#d0d9e8',
			textMuted: '#8896b0',
			accent: '#7cc6e2',
			signalRecommend: '#95cc7c',
			signalVisibility: '#f0c46c',
			signalLove: '#e05a67'
		}
	},
	{
		id: 'cyberpunk',
		name: 'Feral Neon',
		tagline: 'High-contrast acid mint & magenta',
		colorScheme: 'dark',
		category: 'bold',
		tokens: {
			bgBase: '#07060d',
			bgSurface: '#100e1c',
			bgElevated: '#18142b',
			bgRail: '#141026',
			borderSubtle: '#2a224a',
			borderStrong: '#433575',
			textPrimary: '#f4f0ff',
			textSecondary: '#b6a8e8',
			textMuted: '#7868ad',
			accent: '#00f0b5',
			signalRecommend: '#00f0b5',
			signalVisibility: '#ffd60a',
			signalLove: '#ff2e97'
		}
	},
	{
		id: 'matrix-crt',
		name: 'Matrix CRT',
		tagline: 'Phosphor green on pitch terminal black',
		colorScheme: 'dark',
		category: 'bold',
		tokens: {
			bgBase: '#020603',
			bgSurface: '#071109',
			bgElevated: '#0d1d11',
			bgRail: '#09170d',
			borderSubtle: '#163820',
			borderStrong: '#245c34',
			textPrimary: '#d7ffe0',
			textSecondary: '#86d99a',
			textMuted: '#478757',
			accent: '#00e676',
			signalRecommend: '#00e676',
			signalVisibility: '#c6ff00',
			signalLove: '#ff5252'
		}
	},
	{
		id: 'light',
		name: 'Paper Light',
		tagline: 'Crisp studio white with sharp ink',
		colorScheme: 'light',
		category: 'light',
		tokens: {
			bgBase: '#f5f6f8',
			bgSurface: '#ffffff',
			bgElevated: '#eef0f4',
			bgRail: '#eaeef5',
			borderSubtle: '#dfe3eb',
			borderStrong: '#c0c7d4',
			textPrimary: '#111318',
			textSecondary: '#475063',
			textMuted: '#6e778a',
			accent: '#4f46e5',
			signalRecommend: '#16a34a',
			signalVisibility: '#d97706',
			signalLove: '#e11d48'
		}
	},
	{
		id: 'warm-ivory',
		name: 'Warm Ivory',
		tagline: 'Editorial linen paper & terracotta',
		colorScheme: 'light',
		category: 'light',
		tokens: {
			bgBase: '#f6f3ec',
			bgSurface: '#fdfbf7',
			bgElevated: '#efeae0',
			bgRail: '#ece5d7',
			borderSubtle: '#e2dacb',
			borderStrong: '#cabfa9',
			textPrimary: '#1f1c18',
			textSecondary: '#544c42',
			textMuted: '#827769',
			accent: '#c2410c',
			signalRecommend: '#15803d',
			signalVisibility: '#b45309',
			signalLove: '#be123c'
		}
	},
	{
		id: 'solarized-light',
		name: 'Solarized Light',
		tagline: 'Low-glare parchment & ocean blue',
		colorScheme: 'light',
		category: 'light',
		tokens: {
			bgBase: '#eee8d5',
			bgSurface: '#fdf6e3',
			bgElevated: '#e5dec9',
			bgRail: '#e3dbc4',
			borderSubtle: '#d8d0b8',
			borderStrong: '#bfb69b',
			textPrimary: '#073642',
			textSecondary: '#586e75',
			textMuted: '#839496',
			accent: '#268bd2',
			signalRecommend: '#859900',
			signalVisibility: '#b58900',
			signalLove: '#dc322f'
		}
	}
];

export const ACCENT_SWATCHES = [
	'#fe8019',
	'#f97316',
	'#f59e0b',
	'#10b981',
	'#06b6d4',
	'#3b82f6',
	'#6366f1',
	'#a855f7',
	'#f43f5e'
];

export function getPresetById(id: string): ThemePreset {
	return (
		THEME_PRESETS.find((p) => p.id === id) ??
		THEME_PRESETS.find((p) => p.id === DEFAULT_LOOK.presetId) ??
		THEME_PRESETS[0]
	);
}

export function hexToRgba(hex: string, alpha: number): string {
	const clean = hex.replace('#', '').trim();
	if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
		return `rgba(99, 102, 241, ${alpha})`;
	}
	const r = parseInt(clean.slice(0, 2), 16);
	const g = parseInt(clean.slice(2, 4), 16);
	const b = parseInt(clean.slice(4, 6), 16);
	return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function parseLookJson(raw: string): StacksLook | null {
	try {
		const parsed = JSON.parse(raw) as Partial<StacksLook>;
		if (!parsed || typeof parsed !== 'object') return null;

		const presetId =
			typeof parsed.presetId === 'string' &&
			THEME_PRESETS.some((p) => p.id === parsed.presetId)
				? parsed.presetId
				: DEFAULT_LOOK.presetId;

		const accentOverride =
			typeof parsed.accentOverride === 'string' &&
			/^#[0-9a-fA-F]{6}$/.test(parsed.accentOverride)
				? parsed.accentOverride
				: null;

		const density: DensityMode =
			parsed.density === 'compact' ||
			parsed.density === 'comfortable' ||
			parsed.density === 'spacious'
				? parsed.density
				: DEFAULT_LOOK.density;

		const radius: RadiusMode =
			parsed.radius === 'sharp' ||
			parsed.radius === 'crisp' ||
			parsed.radius === 'rounded' ||
			parsed.radius === 'soft'
				? parsed.radius
				: DEFAULT_LOOK.radius;

		const font: FontMode =
			parsed.font === 'inter' ||
			parsed.font === 'jakarta' ||
			parsed.font === 'grotesk' ||
			parsed.font === 'mono'
				? parsed.font
				: DEFAULT_LOOK.font;

		const customCss =
			typeof parsed.customCss === 'string' ? parsed.customCss.slice(0, 8000) : '';

		return {
			version: 1,
			presetId,
			accentOverride,
			density,
			radius,
			font,
			customCss
		};
	} catch {
		return null;
	}
}

export function lookToCssVars(look: StacksLook): Record<string, string> {
	const preset = getPresetById(look.presetId);
	const accent = look.accentOverride ?? preset.tokens.accent;

	const radiusMap: Record<RadiusMode, { sm: string; md: string }> = {
		sharp: { sm: '0px', md: '2px' },
		crisp: { sm: '6px', md: '10px' },
		rounded: { sm: '10px', md: '14px' },
		soft: { sm: '14px', md: '20px' }
	};

	const densityMap: Record<DensityMode, { cardPad: string; stackGap: string }> = {
		compact: { cardPad: '0.875rem', stackGap: '0.625rem' },
		comfortable: { cardPad: '1.25rem', stackGap: '1rem' },
		spacious: { cardPad: '1.625rem', stackGap: '1.375rem' }
	};

	const fontMap: Record<FontMode, string> = {
		inter: "'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif",
		jakarta: "'Plus Jakarta Sans', 'Inter', ui-sans-serif, system-ui, sans-serif",
		grotesk: "'Space Grotesk', 'Inter', ui-sans-serif, system-ui, sans-serif",
		mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
	};

	return {
		'--bg-base': preset.tokens.bgBase,
		'--bg-surface': preset.tokens.bgSurface,
		'--bg-elevated': preset.tokens.bgElevated,
		'--bg-rail': preset.tokens.bgRail,
		'--border-subtle': preset.tokens.borderSubtle,
		'--border-strong': preset.tokens.borderStrong,
		'--text-primary': preset.tokens.textPrimary,
		'--text-secondary': preset.tokens.textSecondary,
		'--text-muted': preset.tokens.textMuted,
		'--accent': accent,
		'--accent-soft': hexToRgba(accent, preset.colorScheme === 'light' ? 0.12 : 0.16),
		'--signal-recommend': preset.tokens.signalRecommend,
		'--signal-visibility': preset.tokens.signalVisibility,
		'--signal-love': preset.tokens.signalLove,
		'--radius-sm': radiusMap[look.radius].sm,
		'--radius-md': radiusMap[look.radius].md,
		'--card-pad': densityMap[look.density].cardPad,
		'--stack-gap': densityMap[look.density].stackGap,
		'--font-body': fontMap[look.font],
		'--font-mono': "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
	};
}
