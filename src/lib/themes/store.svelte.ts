import { browser } from '$app/environment';
import {
	DEFAULT_LOOK,
	getPresetById,
	lookToCssVars,
	parseLookJson,
	type StacksLook
} from './presets';

export const LOOK_STORAGE_KEY = 'stacks:look:v1';

export function applyLookToDocument(look: StacksLook): void {
	if (!browser) return;
	const root = document.documentElement;
	const preset = getPresetById(look.presetId);
	const vars = lookToCssVars(look);

	root.setAttribute('data-theme', preset.id);
	root.setAttribute('data-density', look.density);
	root.style.colorScheme = preset.colorScheme;

	for (const [prop, val] of Object.entries(vars)) {
		root.style.setProperty(prop, val);
	}

	let styleEl = document.getElementById('stacks-custom-css') as HTMLStyleElement | null;
	if (!styleEl) {
		styleEl = document.createElement('style');
		styleEl.id = 'stacks-custom-css';
		document.head.appendChild(styleEl);
	}
	styleEl.textContent = look.customCss;
}

export function loadStoredLook(): StacksLook {
	if (!browser) return { ...DEFAULT_LOOK };
	const raw = window.localStorage.getItem(LOOK_STORAGE_KEY);
	if (!raw) return { ...DEFAULT_LOOK };
	return parseLookJson(raw) ?? { ...DEFAULT_LOOK };
}

export function saveLook(look: StacksLook): void {
	if (!browser) return;
	window.localStorage.setItem(LOOK_STORAGE_KEY, JSON.stringify(look));
	applyLookToDocument(look);
}

class ThemeState {
	look = $state<StacksLook>({ ...DEFAULT_LOOK });
	studioOpen = $state(false);

	init() {
		if (!browser) return;
		this.look = loadStoredLook();
		applyLookToDocument(this.look);
	}

	update(patch: Partial<StacksLook>) {
		this.look = { ...this.look, ...patch, version: 1 };
		saveLook(this.look);
	}

	reset() {
		this.look = { ...DEFAULT_LOOK };
		saveLook(this.look);
	}

	importJson(raw: string): boolean {
		const parsed = parseLookJson(raw);
		if (!parsed) return false;
		this.look = parsed;
		saveLook(this.look);
		return true;
	}

	exportJson(): string {
		return JSON.stringify(this.look, null, 2);
	}
}

export const themeState = new ThemeState();
