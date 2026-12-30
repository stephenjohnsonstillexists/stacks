export type DensityMode = 'compact' | 'comfortable' | 'spacious';
export type RadiusMode = 'sharp' | 'crisp' | 'rounded' | 'soft';
export type FontMode = 'inter' | 'jakarta' | 'grotesk' | 'mono';
export type ThemeCategory = 'dark' | 'bold' | 'light';

export interface ThemeTokens {
	bgBase: string;
	bgSurface: string;
	bgElevated: string;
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
	presetId: 'dark',
	accentOverride: null,
	density: 'comfortable',
	radius: 'crisp',
	font: 'inter',
	customCss: ''
};

export const THEME_PRESETS: ThemePreset[] = [
	// Classic Dark Themes
	{
		id: 'dark',
		name: 'True Dark',
		tagline: 'Restrained obsidian dark mode (default)',
		colorScheme: 'dark',
		category: 'dark',
		tokens: {
			bgBase: '#0b0c0e',
			bgSurface: '#121418',
			bgElevated: '#1a1d24',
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
		tagline: 'Deep storm indigo with neon highlights',
		colorScheme: 'dark',
		category: 'dark',
		tokens: {
			bgBase: '#16161e',
			bgSurface: '#1a1b26',
			bgElevated: '#24283b',
			borderSubtle: '#2f3549',
			borderStrong: '#414868',
			textPrimary: '#c0caf5',
			textSecondary: '#9aa5ce',
			textMuted: '#565f89',
			accent: '#7aa2f7',
			signalRecommend: '#9ece6a',
			signalVisibility: '#e0af68',
			signalLove: '#f7768e'
		}
	},
	{
		id: 'catppuccin-mocha',
		name: 'Catppuccin Mocha',
		tagline: 'Soothing pastel dark with mauve accent',
		colorScheme: 'dark',
		category: 'dark',
		tokens: {
			bgBase: '#11111b',
			bgSurface: '#1e1e2e',
			bgElevated: '#262637',
			borderSubtle: '#313244',
			borderStrong: '#45475a',
			textPrimary: '#cdd6f4',
			textSecondary: '#bac2de',
			textMuted: '#7f849c',
			accent: '#cba6f7',
			signalRecommend: '#a6e3a1',
			signalVisibility: '#f9e2af',
			signalLove: '#f38ba8'
		}
	},
	{
		id: 'gruvbox-dark',
		name: 'Gruvbox Dark',
		tagline: 'Warm retro terminal palette',
		colorScheme: 'dark',
		category: 'dark',
		tokens: {
			bgBase: '#1d2021',
			bgSurface: '#282828',
			bgElevated: '#32302f',
			borderSubtle: '#3c3836',
			borderStrong: '#504945',
			textPrimary: '#ebdbb2',
			textSecondary: '#d5c4a1',
			textMuted: '#928374',
			accent: '#fe8019',
			signalRecommend: '#b8bb26',
			signalVisibility: '#fabd2f',
			signalLove: '#fb4934'
		}
	},
	{
		id: 'nord',
		name: 'Nord',
		tagline: 'Arctic slate and frost blue',
		colorScheme: 'dark',
		category: 'dark',
		tokens: {
			bgBase: '#242933',
			bgSurface: '#2e3440',
			bgElevated: '#3b4252',
			borderSubtle: '#434c5e',
			borderStrong: '#4c566a',
			textPrimary: '#eceff4',
			textSecondary: '#d8dee9',
			textMuted: '#8894aa',
			accent: '#88c0d0',
			signalRecommend: '#a3be8c',
			signalVisibility: '#ebcb8b',
			signalLove: '#bf616a'
		}
	},
	{
		id: 'rose-pine',
		name: 'Rose Pine',
		tagline: 'Velvet dark with pine, rose, and gold',
		colorScheme: 'dark',
		category: 'dark',
		tokens: {
			bgBase: '#191724',
			bgSurface: '#1f1d2e',
			bgElevated: '#26233a',
			borderSubtle: '#312e44',
			borderStrong: '#403d52',
			textPrimary: '#e0def4',
			textSecondary: '#b4b0ce',
			textMuted: '#6e6a86',
			accent: '#ebbcba',
			signalRecommend: '#9ccfd8',
			signalVisibility: '#f6c177',
			signalLove: '#eb6f92'
		}
	},
	{
		id: 'dracula',
		name: 'Dracula',
		tagline: 'Punchy charcoal with vibrant purple, pink, and mint',
		colorScheme: 'dark',
		category: 'dark',
		tokens: {
			bgBase: '#1e1f29',
			bgSurface: '#282a36',
			bgElevated: '#343746',
			borderSubtle: '#44475a',
			borderStrong: '#5b5f78',
			textPrimary: '#f8f8f2',
			textSecondary: '#cfd2e6',
			textMuted: '#8b92b2',
			accent: '#bd93f9',
			signalRecommend: '#50fa7b',
			signalVisibility: '#ffb86c',
			signalLove: '#ff79c6'
		}
	},
	{
		id: 'kanagawa',
		name: 'Kanagawa',
		tagline: 'Deep sumi ink with wave blue and autumn gold',
		colorScheme: 'dark',
		category: 'dark',
		tokens: {
			bgBase: '#16161d',
			bgSurface: '#1f1f28',
			bgElevated: '#2a2a37',
			borderSubtle: '#363646',
			borderStrong: '#54546d',
			textPrimary: '#dcd7ba',
			textSecondary: '#c8c093',
			textMuted: '#727169',
			accent: '#7e9cd8',
			signalRecommend: '#98bb6c',
			signalVisibility: '#e6c384',
			signalLove: '#ff5d62'
		}
	},

	// Bold & Expressive Themes
	{
		id: 'cyberpunk',
		name: 'Feral Neon',
		tagline: 'High-contrast controlled-chaos acid mint & magenta',
		colorScheme: 'dark',
		category: 'bold',
		tokens: {
			bgBase: '#07060d',
			bgSurface: '#100e1c',
			bgElevated: '#18142b',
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
		tagline: 'Razor-sharp phosphor green on pitch terminal black',
		colorScheme: 'dark',
		category: 'bold',
		tokens: {
			bgBase: '#020603',
			bgSurface: '#071109',
			bgElevated: '#0d1d11',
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
		id: 'crimson-forge',
		name: 'Crimson Forge',
		tagline: 'Volcanic obsidian with molten crimson and ember',
		colorScheme: 'dark',
		category: 'bold',
		tokens: {
			bgBase: '#0d0708',
			bgSurface: '#160d0f',
			bgElevated: '#211316',
			borderSubtle: '#381e24',
			borderStrong: '#572c36',
			textPrimary: '#fcecef',
			textSecondary: '#d4aeb5',
			textMuted: '#8f6870',
			accent: '#ef4444',
			signalRecommend: '#4ade80',
			signalVisibility: '#fb923c',
			signalLove: '#f43f5e'
		}
	},
	{
		id: 'synthwave-84',
		name: 'Synthwave 84',
		tagline: 'Outrun midnight plum with hot pink and laser cyan',
		colorScheme: 'dark',
		category: 'bold',
		tokens: {
			bgBase: '#1b132b',
			bgSurface: '#24193a',
			bgElevated: '#30224d',
			borderSubtle: '#43306b',
			borderStrong: '#614699',
			textPrimary: '#f7ecff',
			textSecondary: '#ccb8e8',
			textMuted: '#8c76b0',
			accent: '#ff4ecd',
			signalRecommend: '#36f9f6',
			signalVisibility: '#fede5d',
			signalLove: '#ff4ecd'
		}
	},
	{
		id: 'everforest',
		name: 'Everforest',
		tagline: 'Deep mossy forest pine with warm sage and gold',
		colorScheme: 'dark',
		category: 'bold',
		tokens: {
			bgBase: '#1e2326',
			bgSurface: '#272e33',
			bgElevated: '#323c41',
			borderSubtle: '#414b50',
			borderStrong: '#56635f',
			textPrimary: '#d3c6aa',
			textSecondary: '#b2b8a8',
			textMuted: '#859289',
			accent: '#a7c080',
			signalRecommend: '#83c092',
			signalVisibility: '#dbbc7f',
			signalLove: '#e67e80'
		}
	},
	{
		id: 'amber-terminal',
		name: 'Amber Terminal',
		tagline: 'Vintage monochrome amber phosphor hardware vibe',
		colorScheme: 'dark',
		category: 'bold',
		tokens: {
			bgBase: '#0c0904',
			bgSurface: '#151008',
			bgElevated: '#21180b',
			borderSubtle: '#3a2a12',
			borderStrong: '#5c421c',
			textPrimary: '#ffe4b5',
			textSecondary: '#d9a757',
			textMuted: '#8c6932',
			accent: '#ffb000',
			signalRecommend: '#d4e157',
			signalVisibility: '#ffb000',
			signalLove: '#ff6e40'
		}
	},
	{
		id: 'cobalt-blueprint',
		name: 'Cobalt Blueprint',
		tagline: 'Deep royal engineering blue with bright gold accents',
		colorScheme: 'dark',
		category: 'bold',
		tokens: {
			bgBase: '#0d1b2e',
			bgSurface: '#132742',
			bgElevated: '#1b3559',
			borderSubtle: '#264978',
			borderStrong: '#3867a6',
			textPrimary: '#edf5ff',
			textSecondary: '#b0cae8',
			textMuted: '#6f92ba',
			accent: '#ffc600',
			signalRecommend: '#3ad900',
			signalVisibility: '#ffc600',
			signalLove: '#ff628c'
		}
	},

	// High-Quality Light Themes
	{
		id: 'light',
		name: 'Paper Light',
		tagline: 'Crisp studio white with sharp neutral ink',
		colorScheme: 'light',
		category: 'light',
		tokens: {
			bgBase: '#f5f6f8',
			bgSurface: '#ffffff',
			bgElevated: '#eef0f4',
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
		tagline: 'Editorial linen paper with espresso ink & terracotta',
		colorScheme: 'light',
		category: 'light',
		tokens: {
			bgBase: '#f6f3ec',
			bgSurface: '#fdfbf7',
			bgElevated: '#efeae0',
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
		id: 'catppuccin-latte',
		name: 'Catppuccin Latte',
		tagline: 'Soft pastel daylight with sapphire & mauve tones',
		colorScheme: 'light',
		category: 'light',
		tokens: {
			bgBase: '#eff1f5',
			bgSurface: '#fafbfc',
			bgElevated: '#e6e9ef',
			borderSubtle: '#ccd0da',
			borderStrong: '#acb0be',
			textPrimary: '#4c4f69',
			textSecondary: '#5c5f77',
			textMuted: '#7c7f93',
			accent: '#8839ef',
			signalRecommend: '#40a02b',
			signalVisibility: '#df8e1d',
			signalLove: '#d20f39'
		}
	},
	{
		id: 'solarized-light',
		name: 'Solarized Light',
		tagline: 'Classic low-glare parchment for long reading sessions',
		colorScheme: 'light',
		category: 'light',
		tokens: {
			bgBase: '#eee8d5',
			bgSurface: '#fdf6e3',
			bgElevated: '#e5dec9',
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
	},
	{
		id: 'nord-snow',
		name: 'Nord Snow',
		tagline: 'Clean arctic frost white with steel blue accents',
		colorScheme: 'light',
		category: 'light',
		tokens: {
			bgBase: '#eceff4',
			bgSurface: '#f8f9fb',
			bgElevated: '#e5e9f0',
			borderSubtle: '#d8dee9',
			borderStrong: '#b8c3d6',
			textPrimary: '#2e3440',
			textSecondary: '#434c5e',
			textMuted: '#69758c',
			accent: '#5e81ac',
			signalRecommend: '#4f7a44',
			signalVisibility: '#b57b1b',
			signalLove: '#bf616a'
		}
	},
	{
		id: 'matcha-cream',
		name: 'Matcha Cream',
		tagline: 'Botanical sage cream with crisp forest emerald',
		colorScheme: 'light',
		category: 'light',
		tokens: {
			bgBase: '#edf2ec',
			bgSurface: '#f8faf7',
			bgElevated: '#e1eae0',
			borderSubtle: '#cddbc9',
			borderStrong: '#aec4a9',
			textPrimary: '#1a291c',
			textSecondary: '#3f5743',
			textMuted: '#667f6a',
			accent: '#15803d',
			signalRecommend: '#15803d',
			signalVisibility: '#ca8a04',
			signalLove: '#be123c'
		}
	},
	{
		id: 'rose-dawn',
		name: 'Rose Dawn',
		tagline: 'Warm pearl blush with deep wine and berry accents',
		colorScheme: 'light',
		category: 'light',
		tokens: {
			bgBase: '#faf4ed',
			bgSurface: '#fffaf3',
			bgElevated: '#f2e9e1',
			borderSubtle: '#dfdad9',
			borderStrong: '#cecacd',
			textPrimary: '#575279',
			textSecondary: '#6e6a86',
			textMuted: '#9893a5',
			accent: '#b4637a',
			signalRecommend: '#286983',
			signalVisibility: '#ea9d34',
			signalLove: '#b4637a'
		}
	},
	{
		id: 'bauhaus-daylight',
		name: 'Bauhaus Daylight',
		tagline: 'Bold stark white with high-contrast cobalt and vermilion',
		colorScheme: 'light',
		category: 'light',
		tokens: {
			bgBase: '#f4f4f0',
			bgSurface: '#ffffff',
			bgElevated: '#eaeae2',
			borderSubtle: '#d0d0c4',
			borderStrong: '#18181b',
			textPrimary: '#111111',
			textSecondary: '#3f3f46',
			textMuted: '#71717a',
			accent: '#1d4ed8',
			signalRecommend: '#15803d',
			signalVisibility: '#d97706',
			signalLove: '#dc2626'
		}
	}
];

export const ACCENT_SWATCHES = [
	'#6366f1',
	'#3b82f6',
	'#06b6d4',
	'#10b981',
	'#f59e0b',
	'#f97316',
	'#f43f5e',
	'#ec4899',
	'#a855f7'
];

export function getPresetById(id: string): ThemePreset {
	return THEME_PRESETS.find((p) => p.id === id) ?? THEME_PRESETS[0];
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
