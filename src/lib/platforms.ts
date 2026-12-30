export interface PlatformDef {
	id: string;
	label: string;
}

export const OS_PLATFORMS: PlatformDef[] = [
	{ id: 'linux', label: 'Linux' },
	{ id: 'macos', label: 'macOS' },
	{ id: 'windows', label: 'Windows' },
	{ id: 'android', label: 'Android' },
	{ id: 'ios', label: 'iOS' },
	{ id: 'docker', label: 'Docker' },
	{ id: 'freebsd', label: 'FreeBSD' },
	{ id: 'web', label: 'Web' }
];

export interface HardwareDef {
	id: string;
	label: string;
	keywords: string[];
}

export const HARDWARE_PROFILES: HardwareDef[] = [
	{
		id: 'apple-silicon',
		label: 'Apple Silicon (M1-M4)',
		keywords: ['apple silicon', 'metal', 'mlx', 'macos', 'm1', 'm2', 'm3', 'm4', 'arm64']
	},
	{
		id: 'nvidia',
		label: 'NVIDIA GPU (CUDA)',
		keywords: ['nvidia', 'cuda', 'rtx', 'gpu', 'vram', 'tensor']
	},
	{
		id: 'amd',
		label: 'AMD GPU / ROCm / Vulkan',
		keywords: ['amd', 'rocm', 'vulkan', 'radeon', 'gpu']
	},
	{
		id: 'intel',
		label: 'Intel / Arc / x86_64',
		keywords: ['intel', 'arc', 'sycl', 'x86', 'n100', 'quicksync', 'cpu']
	},
	{
		id: 'arm',
		label: 'ARM / Raspberry Pi / NAS',
		keywords: ['arm', 'pi', 'raspberry', 'nas', 'synology', 'sbc', 'oci', 'low']
	},
	{
		id: 'low-ram',
		label: 'Low RAM / Mini PC / VPS',
		keywords: ['ram', 'mb', 'tiny', 'lightweight', 'minimal', 'vps', 'mini pc', 'n100', 'cpu']
	}
];

export function getPlatformLabel(id: string): string {
	return OS_PLATFORMS.find((p) => p.id === id.toLowerCase())?.label ?? id;
}

export function getHardwareLabel(id: string): string {
	return HARDWARE_PROFILES.find((h) => h.id === id.toLowerCase())?.label ?? id;
}

export function matchesHardware(
	project: {
		hardwareNotes?: string | null;
		description?: string | null;
		tagline?: string | null;
		tags?: string[];
		platforms?: string[];
	},
	hwId: string
): boolean {
	const profile = HARDWARE_PROFILES.find((h) => h.id === hwId.toLowerCase());
	if (!profile) return true;
	const haystack = [
		project.hardwareNotes ?? '',
		project.description ?? '',
		project.tagline ?? '',
		...(project.tags ?? []),
		...(project.platforms ?? [])
	]
		.join(' ')
		.toLowerCase();

	return profile.keywords.some((kw) => haystack.includes(kw));
}
