import { eq, sql } from 'drizzle-orm';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import * as schema from './schema';
import { comments, projectAlternatives, projects, stackItems, stacks } from './schema';

interface Wave3Project {
	id: string;
	slug: string;
	name: string;
	tagline: string;
	description: string;
	sourceUrl: string;
	homepageUrl?: string;
	creatorName: string;
	creatorUrl: string;
	substackId: string;
	submittedById: string;
	license: string;
	tags: string[];
	platforms: string[];
	hardwareNotes: string;
	installEasy?: string;
	installRecommended?: string;
	installManual?: string;
	recommendCount: number;
	visibilityCount: number;
	loveCount: number;
	downloadsCount: number;
	hoursOld: number;
}

const WAVE3_PROJECTS: Wave3Project[] = [
	{
		id: 'proj_nixos',
		slug: 'nixos',
		name: 'NixOS',
		tagline: 'Declarative, reproducible Linux distro for people tired of breaking their shit on updates.',
		description:
			'Define your entire OS, packages, and services in one config file with instant atomic rollbacks from the boot menu when an experiment goes sideways.',
		sourceUrl: 'https://github.com/NixOS/nixpkgs',
		homepageUrl: 'https://nixos.org',
		creatorName: 'NixOS Contributors',
		creatorUrl: 'https://github.com/NixOS',
		substackId: 'sub_distros',
		submittedById: 'user_vex',
		license: 'MIT',
		tags: ['linux', 'declarative', 'reproducible', 'rollback'],
		platforms: ['linux'],
		hardwareNotes: 'x86_64 and ARM64; shines on multi-machine setups and servers.',
		installManual: 'Download the official NixOS ISO from https://nixos.org/download/',
		recommendCount: 47,
		visibilityCount: 28,
		loveCount: 54,
		downloadsCount: 2340,
		hoursOld: 4
	},
	{
		id: 'proj_arch_linux',
		slug: 'arch-linux',
		name: 'Arch Linux',
		tagline: 'No-BS rolling-release Linux with the AUR and the best documentation on the internet.',
		description:
			'Minimalist base install that stays completely out of your way and ships bleeding-edge kernels and Mesa/Vulkan drivers days after upstream.',
		sourceUrl: 'https://gitlab.archlinux.org/archlinux',
		homepageUrl: 'https://archlinux.org',
		creatorName: 'Arch Linux Team',
		creatorUrl: 'https://archlinux.org',
		substackId: 'sub_distros',
		submittedById: 'user_founder',
		license: 'GPL-2.0',
		tags: ['linux', 'rolling', 'aur', 'minimal'],
		platforms: ['linux'],
		hardwareNotes: 'x86_64; base layer behind Omarchy and CachyOS.',
		installManual: 'Download the monthly ISO from https://archlinux.org/download/ and run archinstall.',
		recommendCount: 62,
		visibilityCount: 24,
		loveCount: 69,
		downloadsCount: 4120,
		hoursOld: 5
	},
	{
		id: 'proj_bazzite',
		slug: 'bazzite',
		name: 'Bazzite',
		tagline: 'Immutable SteamOS-like Linux distro for desktops, living-room HTPCs, and handhelds.',
		description:
			'Fedora Atomic image pre-wired with Proton, HDR, Gamescope, and NVIDIA/AMD drivers so you can ditch Windows for gaming without babysitting packages.',
		sourceUrl: 'https://github.com/ublue-os/bazzite',
		homepageUrl: 'https://bazzite.gg',
		creatorName: 'Universal Blue',
		creatorUrl: 'https://github.com/ublue-os',
		substackId: 'sub_distros',
		submittedById: 'user_kade',
		license: 'Apache-2.0',
		tags: ['gaming', 'immutable', 'fedora', 'steamos'],
		platforms: ['linux'],
		hardwareNotes: 'Supports AMD, NVIDIA, Intel Arc, Steam Deck, ROG Ally, and Legion Go.',
		installManual: 'Pick your GPU/device image at https://bazzite.gg and flash with Ventoy.',
		recommendCount: 45,
		visibilityCount: 31,
		loveCount: 53,
		downloadsCount: 1980,
		hoursOld: 3
	},
	{
		id: 'proj_uv',
		slug: 'uv',
		name: 'uv',
		tagline: 'Astral Rust Python package manager that makes pip and virtualenv feel like fucking dial-up.',
		description:
			'Replaces pip, pip-tools, poetry, pyenv, and virtualenv with one absurdly fast Rust binary that resolves and installs Python environments in milliseconds.',
		sourceUrl: 'https://github.com/astral-sh/uv',
		homepageUrl: 'https://docs.astral.sh/uv/',
		creatorName: 'Astral',
		creatorUrl: 'https://github.com/astral-sh',
		substackId: 'sub_tiny',
		submittedById: 'user_mira',
		license: 'MIT',
		tags: ['python', 'rust', 'package-manager', 'fast'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Single static Rust binary; zero Python pre-install required.',
		installEasy: 'curl -LsSf https://astral.sh/uv/install.sh | sh',
		installRecommended: 'yay -S --needed uv',
		recommendCount: 68,
		visibilityCount: 42,
		loveCount: 77,
		downloadsCount: 3890,
		hoursOld: 1
	},
	{
		id: 'proj_ruff',
		slug: 'ruff',
		name: 'Ruff',
		tagline: 'Blazing-fast Rust Python linter and formatter that finishes before your finger leaves Enter.',
		description:
			'Replaces Flake8, Black, isort, and a dozen slow Python plugins with a single 100x faster Rust binary.',
		sourceUrl: 'https://github.com/astral-sh/ruff',
		homepageUrl: 'https://docs.astral.sh/ruff/',
		creatorName: 'Astral',
		creatorUrl: 'https://github.com/astral-sh',
		substackId: 'sub_tiny',
		submittedById: 'user_mira',
		license: 'MIT',
		tags: ['python', 'linter', 'formatter', 'rust'],
		platforms: ['linux', 'macos', 'windows'],
		hardwareNotes: 'Single binary; instant on monorepos.',
		installEasy: 'yay -S --needed ruff',
		recommendCount: 51,
		visibilityCount: 24,
		loveCount: 56,
		downloadsCount: 2410,
		hoursOld: 6
	},
	{
		id: 'proj_bun',
		slug: 'bun',
		name: 'Bun',
		tagline: 'Ridiculously fast all-in-one JS/TS runtime, bundler, test runner, and npm replacement.',
		description:
			'Built on JavaScriptCore in Zig; installs node_modules in seconds and runs TypeScript natively without config hell.',
		sourceUrl: 'https://github.com/oven-sh/bun',
		homepageUrl: 'https://bun.sh',
		creatorName: 'Oven / Jarred Sumner',
		creatorUrl: 'https://github.com/oven-sh',
		substackId: 'sub_tools',
		submittedById: 'user_founder',
		license: 'MIT',
		tags: ['typescript', 'javascript', 'zig', 'runtime'],
		platforms: ['linux', 'macos', 'windows', 'docker'],
		hardwareNotes: 'Native x86_64 and ARM64 binaries.',
		installEasy: 'curl -fsSL https://bun.sh/install | bash',
		recommendCount: 49,
		visibilityCount: 29,
		loveCount: 55,
		downloadsCount: 2780,
		hoursOld: 4
	},
	{
		id: 'proj_ytdlp',
		slug: 'yt-dlp',
		name: 'yt-dlp',
		tagline: 'Unstoppable CLI media downloader that keeps working no matter how hard sites try to break it.',
		description:
			'Community fork of youtube-dl supporting 1,000+ video and audio sites with SponsorBlock, format merging via FFmpeg, and subtitle embedding.',
		sourceUrl: 'https://github.com/yt-dlp/yt-dlp',
		creatorName: 'yt-dlp Contributors',
		creatorUrl: 'https://github.com/yt-dlp',
		substackId: 'sub_utilities',
		submittedById: 'user_founder',
		license: 'Unlicense',
		tags: ['video', 'downloads', 'cli', 'archiving'],
		platforms: ['linux', 'macos', 'windows', 'freebsd', 'android'],
		hardwareNotes: 'Pairs with FFmpeg; runs in Termux on Android too.',
		installEasy: 'yay -S --needed yt-dlp',
		recommendCount: 71,
		visibilityCount: 33,
		loveCount: 84,
		downloadsCount: 5120,
		hoursOld: 2
	},
	{
		id: 'proj_ffmpeg',
		slug: 'ffmpeg',
		name: 'FFmpeg',
		tagline: 'The undisputed Swiss-army chainsaw of video, audio, and hardware-accelerated transcoding.',
		description:
			'Converts, trims, muxes, filters, and streams literally every media format ever invented, powering half the open-source media ecosystem.',
		sourceUrl: 'https://github.com/FFmpeg/FFmpeg',
		homepageUrl: 'https://ffmpeg.org',
		creatorName: 'FFmpeg Team',
		creatorUrl: 'https://ffmpeg.org',
		substackId: 'sub_media',
		submittedById: 'user_kade',
		license: 'LGPL-2.1',
		tags: ['video', 'audio', 'transcoding', 'cli'],
		platforms: ['linux', 'macos', 'windows', 'freebsd', 'android'],
		hardwareNotes: 'Supports NVENC, Intel VAAPI/QuickSync, AMD AMF, and Apple VideoToolbox.',
		installEasy: 'yay -S --needed ffmpeg',
		recommendCount: 69,
		visibilityCount: 25,
		loveCount: 78,
		downloadsCount: 5490,
		hoursOld: 8
	},
	{
		id: 'proj_mpv',
		slug: 'mpv',
		name: 'mpv',
		tagline: 'Zero-bloat, hardware-accelerated video player that plays anything without choking.',
		description:
			'Minimalist C media player with Vulkan/VAAPI/Metal rendering, Lua scripting, and instant yt-dlp URL playback.',
		sourceUrl: 'https://github.com/mpv-player/mpv',
		homepageUrl: 'https://mpv.io',
		creatorName: 'mpv Contributors',
		creatorUrl: 'https://github.com/mpv-player',
		substackId: 'sub_media',
		submittedById: 'user_vex',
		license: 'GPL-2.0',
		tags: ['video', 'player', 'wayland', 'minimal'],
		platforms: ['linux', 'macos', 'windows', 'freebsd', 'android'],
		hardwareNotes: 'Hardware video decode on Intel Arc, AMD, NVIDIA, and Apple Silicon.',
		installEasy: 'yay -S --needed mpv',
		recommendCount: 56,
		visibilityCount: 23,
		loveCount: 64,
		downloadsCount: 3120,
		hoursOld: 7
	},
	{
		id: 'proj_vlc',
		slug: 'vlc',
		name: 'VLC Media Player',
		tagline: 'The indestructible open-source player that will happily play a half-corrupted AVI from 2004.',
		description:
			'Cross-platform media player and network streamer with every codec baked in and zero telemetry.',
		sourceUrl: 'https://code.videolan.org/videolan/vlc',
		homepageUrl: 'https://www.videolan.org/vlc/',
		creatorName: 'VideoLAN',
		creatorUrl: 'https://www.videolan.org',
		substackId: 'sub_media',
		submittedById: 'user_kade',
		license: 'GPL-2.0',
		tags: ['video', 'player', 'cross-platform', 'codecs'],
		platforms: ['linux', 'macos', 'windows', 'android', 'ios', 'freebsd'],
		hardwareNotes: 'Runs on literally every device ever built.',
		installEasy: 'yay -S --needed vlc',
		recommendCount: 54,
		visibilityCount: 16,
		loveCount: 59,
		downloadsCount: 4780,
		hoursOld: 14
	},
	{
		id: 'proj_obs',
		slug: 'obs-studio',
		name: 'OBS Studio',
		tagline: 'The free, open-source standard for screen recording, virtual cameras, and live streaming.',
		description:
			'Hardware-accelerated Wayland/PipeWire, macOS, and Windows capture with scenes, filters, and zero watermarks or paywalls.',
		sourceUrl: 'https://github.com/obsproject/obs-studio',
		homepageUrl: 'https://obsproject.com',
		creatorName: 'OBS Project',
		creatorUrl: 'https://github.com/obsproject',
		substackId: 'sub_media',
		submittedById: 'user_mira',
		license: 'GPL-2.0',
		tags: ['recording', 'streaming', 'wayland', 'video'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Supports NVENC, Intel VAAPI/QSV, AMD AMF, and Apple Silicon.',
		installEasy: 'yay -S --needed obs-studio',
		recommendCount: 58,
		visibilityCount: 22,
		loveCount: 63,
		downloadsCount: 3840,
		hoursOld: 9
	},
	{
		id: 'proj_kdenlive',
		slug: 'kdenlive',
		name: 'Kdenlive',
		tagline: 'Capable open-source multi-track video editor that does not charge you $25/month forever.',
		description:
			'KDE non-linear video editor with proxy editing, keyframes, audio waveforms, and GPU-accelerated rendering.',
		sourceUrl: 'https://invent.kde.org/multimedia/kdenlive',
		homepageUrl: 'https://kdenlive.org',
		creatorName: 'KDE Community',
		creatorUrl: 'https://kde.org',
		substackId: 'sub_media',
		submittedById: 'user_mira',
		license: 'GPL-3.0',
		tags: ['video-editing', 'kde', 'creative', 'open-source'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Proxy clips make 4K timelines smooth even on modest laptops.',
		installEasy: 'yay -S --needed kdenlive',
		recommendCount: 39,
		visibilityCount: 18,
		loveCount: 42,
		downloadsCount: 1690,
		hoursOld: 11
	},
	{
		id: 'proj_blender',
		slug: 'blender',
		name: 'Blender',
		tagline: 'World-class open-source 3D modeling, sculpting, animation, and Cycles rendering powerhouse.',
		description:
			'Rivals $2,000/year proprietary 3D suites while staying 100% free and open source forever.',
		sourceUrl: 'https://projects.blender.org/blender/blender',
		homepageUrl: 'https://www.blender.org',
		creatorName: 'Blender Foundation',
		creatorUrl: 'https://www.blender.org',
		substackId: 'sub_voice',
		submittedById: 'user_mira',
		license: 'GPL-3.0',
		tags: ['3d', 'rendering', 'creative', 'gpu'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Cycles GPU rendering on NVIDIA OptiX, AMD HIP, Intel oneAPI, and Apple Metal.',
		installEasy: 'yay -S --needed blender',
		recommendCount: 61,
		visibilityCount: 24,
		loveCount: 72,
		downloadsCount: 4320,
		hoursOld: 10
	},
	{
		id: 'proj_ventoy',
		slug: 'ventoy',
		name: 'Ventoy',
		tagline: 'Drop 20 OS ISOs onto one USB stick and stop re-flashing thumb drives like a caveman.',
		description:
			'Install Ventoy once onto a USB drive, then just drag and drop Linux, FreeBSD, Proxmox, and Windows ISOs to boot any of them from a clean menu.',
		sourceUrl: 'https://github.com/ventoy/Ventoy',
		homepageUrl: 'https://www.ventoy.net',
		creatorName: 'longpanda',
		creatorUrl: 'https://github.com/ventoy',
		substackId: 'sub_utilities',
		submittedById: 'user_kade',
		license: 'GPL-3.0',
		tags: ['usb', 'iso', 'boot', 'sysadmin'],
		platforms: ['linux', 'windows'],
		hardwareNotes: 'Supports UEFI, Secure Boot, and Legacy BIOS.',
		installEasy: 'yay -S --needed ventoy-bin',
		recommendCount: 64,
		visibilityCount: 32,
		loveCount: 75,
		downloadsCount: 3650,
		hoursOld: 3
	},
	{
		id: 'proj_gparted',
		slug: 'gparted',
		name: 'GParted',
		tagline: 'Battle-tested graphical partition editor for resizing, cloning, and rescuing disks.',
		description:
			'Supports ext4, btrfs, xfs, NTFS, FAT32, and LUKS without forcing you to memorize fdisk sector math.',
		sourceUrl: 'https://gitlab.gnome.org/GNOME/gparted',
		homepageUrl: 'https://gparted.org',
		creatorName: 'GParted Team',
		creatorUrl: 'https://gparted.org',
		substackId: 'sub_utilities',
		submittedById: 'user_kade',
		license: 'GPL-2.0',
		tags: ['disks', 'partitions', 'rescue', 'linux'],
		platforms: ['linux'],
		hardwareNotes: 'Available as desktop app and bootable Live ISO (drop straight onto Ventoy).',
		installEasy: 'yay -S --needed gparted',
		recommendCount: 41,
		visibilityCount: 14,
		loveCount: 44,
		downloadsCount: 2180,
		hoursOld: 16
	},
	{
		id: 'proj_wireshark',
		slug: 'wireshark',
		name: 'Wireshark',
		tagline: 'Deep packet inspection for when "it is definitely not DNS" turns out to be DNS.',
		description:
			'The gold-standard network protocol analyzer for capturing and dissecting live LAN, VPN, and container traffic.',
		sourceUrl: 'https://gitlab.com/wireshark/wireshark',
		homepageUrl: 'https://www.wireshark.org',
		creatorName: 'Wireshark Foundation',
		creatorUrl: 'https://www.wireshark.org',
		substackId: 'sub_networking',
		submittedById: 'user_vex',
		license: 'GPL-2.0',
		tags: ['packets', 'networking', 'debugging', 'security'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Pairs cleanly with remote ssh tcpdump pipes.',
		installEasy: 'yay -S --needed wireshark-qt',
		recommendCount: 52,
		visibilityCount: 19,
		loveCount: 54,
		downloadsCount: 2940,
		hoursOld: 12
	},
	{
		id: 'proj_nmap',
		slug: 'nmap',
		name: 'Nmap',
		tagline: 'Fast, legendary network mapper for finding every open port and mystery box on your LAN.',
		description:
			'Essential CLI scanner for host discovery, service fingerprinting, firewall auditing, and NSE scripting.',
		sourceUrl: 'https://github.com/nmap/nmap',
		homepageUrl: 'https://nmap.org',
		creatorName: 'Gordon Lyon (Fyodor)',
		creatorUrl: 'https://nmap.org',
		substackId: 'sub_security',
		submittedById: 'user_vex',
		license: 'NPSL',
		tags: ['security', 'scanner', 'networking', 'cli'],
		platforms: ['linux', 'macos', 'windows', 'freebsd', 'android'],
		hardwareNotes: 'Tiny CLI binary; works in Termux too.',
		installEasy: 'yay -S --needed nmap',
		recommendCount: 55,
		visibilityCount: 18,
		loveCount: 58,
		downloadsCount: 3420,
		hoursOld: 13
	},
	{
		id: 'proj_mitmproxy',
		slug: 'mitmproxy',
		name: 'mitmproxy',
		tagline: 'Interactive HTTPS debugging proxy for inspecting, replaying, and reverse-engineering APIs.',
		description:
			'Terminal, web, and Python-scriptable proxy that lets you see what sketchy apps are actually phoning home.',
		sourceUrl: 'https://github.com/mitmproxy/mitmproxy',
		homepageUrl: 'https://mitmproxy.org',
		creatorName: 'mitmproxy Contributors',
		creatorUrl: 'https://github.com/mitmproxy',
		substackId: 'sub_security',
		submittedById: 'user_vex',
		license: 'MIT',
		tags: ['proxy', 'reverse-engineering', 'http', 'security'],
		platforms: ['linux', 'macos', 'windows', 'docker'],
		hardwareNotes: 'Lightweight TUI + web UI.',
		installEasy: 'yay -S --needed mitmproxy',
		recommendCount: 40,
		visibilityCount: 23,
		loveCount: 45,
		downloadsCount: 1580,
		hoursOld: 8
	},
	{
		id: 'proj_ghidra',
		slug: 'ghidra',
		name: 'Ghidra',
		tagline: 'Open-source reverse-engineering suite and decompiler that does not cost $3,000 a seat.',
		description:
			'Full disassembler, C decompiler, and scripting platform for analyzing x86, ARM, MIPS, and firmware binaries.',
		sourceUrl: 'https://github.com/NationalSecurityAgency/ghidra',
		homepageUrl: 'https://ghidra-sre.org',
		creatorName: 'NSA / Ghidra Contributors',
		creatorUrl: 'https://github.com/NationalSecurityAgency',
		substackId: 'sub_security',
		submittedById: 'user_vex',
		license: 'Apache-2.0',
		tags: ['reverse-engineering', 'decompiler', 'binaries', 'security'],
		platforms: ['linux', 'macos', 'windows'],
		hardwareNotes: 'Requires JDK 17+; 8+ GB RAM recommended for large binaries.',
		installEasy: 'yay -S --needed ghidra',
		recommendCount: 48,
		visibilityCount: 26,
		loveCount: 52,
		downloadsCount: 2140,
		hoursOld: 6
	},
	{
		id: 'proj_radare2',
		slug: 'radare2',
		name: 'radare2',
		tagline: 'Scriptable Unix-style terminal reverse-engineering and binary patching framework.',
		description:
			'Pure C disassembler, hex editor, and debugger that runs over SSH without touching a GUI.',
		sourceUrl: 'https://github.com/radareorg/radare2',
		homepageUrl: 'https://rada.re',
		creatorName: 'pancake / radareorg',
		creatorUrl: 'https://github.com/radareorg',
		substackId: 'sub_security',
		submittedById: 'user_vex',
		license: 'LGPL-3.0',
		tags: ['reverse-engineering', 'cli', 'c', 'debugging'],
		platforms: ['linux', 'macos', 'windows', 'freebsd', 'android'],
		hardwareNotes: 'Zero JVM overhead; runs even on embedded boards and Termux.',
		installEasy: 'yay -S --needed radare2',
		recommendCount: 33,
		visibilityCount: 19,
		loveCount: 35,
		downloadsCount: 1120,
		hoursOld: 11
	},
	{
		id: 'proj_godot',
		slug: 'godot',
		name: 'Godot Engine',
		tagline: '100% free, zero-royalty 2D/3D game engine that fits in a tiny binary and starts in 1 second.',
		description:
			'MIT-licensed engine with GDScript, C#, Vulkan Forward+, and zero surprise runtime fee bullshit.',
		sourceUrl: 'https://github.com/godotengine/godot',
		homepageUrl: 'https://godotengine.org',
		creatorName: 'Godot Foundation',
		creatorUrl: 'https://github.com/godotengine',
		substackId: 'sub_tools',
		submittedById: 'user_mira',
		license: 'MIT',
		tags: ['gamedev', '3d', 'vulkan', 'mit'],
		platforms: ['linux', 'macos', 'windows', 'android', 'freebsd', 'web'],
		hardwareNotes: 'Native Vulkan on Linux/Windows/Android and Metal on Apple Silicon.',
		installEasy: 'yay -S --needed godot',
		recommendCount: 59,
		visibilityCount: 29,
		loveCount: 68,
		downloadsCount: 3290,
		hoursOld: 5
	},
	{
		id: 'proj_yazi',
		slug: 'yazi',
		name: 'Yazi',
		tagline: 'Blazing-fast async Rust terminal file manager with instant image, PDF, and code previews.',
		description:
			'Non-blocking I/O, built-in Kitty/Sixel/Ueberzug++ image previews, and slick keyboard navigation.',
		sourceUrl: 'https://github.com/sxyazi/yazi',
		homepageUrl: 'https://yazi-rs.github.io',
		creatorName: 'sxyazi',
		creatorUrl: 'https://github.com/sxyazi',
		substackId: 'sub_tiny',
		submittedById: 'user_vex',
		license: 'MIT',
		tags: ['file-manager', 'rust', 'tui', 'terminal'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Single Rust binary; looks incredible inside Kitty or Ghostty.',
		installEasy: 'yay -S --needed yazi',
		recommendCount: 46,
		visibilityCount: 27,
		loveCount: 53,
		downloadsCount: 1920,
		hoursOld: 4
	},
	{
		id: 'proj_helix',
		slug: 'helix',
		name: 'Helix',
		tagline: 'Post-modern Rust terminal editor with Tree-sitter, LSP, and multi-cursor baked in out of the box.',
		description:
			'Kakoune-inspired selection-first modal editing with zero 400-line plugin config required.',
		sourceUrl: 'https://github.com/helix-editor/helix',
		homepageUrl: 'https://helix-editor.com',
		creatorName: 'Helix Contributors',
		creatorUrl: 'https://github.com/helix-editor',
		substackId: 'sub_editors',
		submittedById: 'user_vex',
		license: 'MPL-2.0',
		tags: ['editor', 'rust', 'lsp', 'terminal'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Single Rust binary; instant startup over SSH.',
		installEasy: 'yay -S --needed helix',
		recommendCount: 42,
		visibilityCount: 24,
		loveCount: 49,
		downloadsCount: 1740,
		hoursOld: 7
	},
	{
		id: 'proj_just',
		slug: 'just',
		name: 'just',
		tagline: 'Clean Rust command runner that replaces cryptic Makefile tab errors with readable recipes.',
		description:
			'Drop a justfile in any repo for project scripts, .env loading, and cross-platform CLI shortcuts.',
		sourceUrl: 'https://github.com/casey/just',
		homepageUrl: 'https://just.systems',
		creatorName: 'Casey Rodarmor',
		creatorUrl: 'https://github.com/casey',
		substackId: 'sub_tiny',
		submittedById: 'user_founder',
		license: 'CC0-1.0',
		tags: ['rust', 'cli', 'task-runner', 'devops'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Single static binary.',
		installEasy: 'yay -S --needed just',
		recommendCount: 38,
		visibilityCount: 19,
		loveCount: 42,
		downloadsCount: 1460,
		hoursOld: 9
	},
	{
		id: 'proj_excalidraw',
		slug: 'excalidraw',
		name: 'Excalidraw',
		tagline: 'Clean, local-first hand-drawn whiteboard for architecture diagrams and homelab maps.',
		description:
			'Self-hostable static web app with E2EE live collaboration, SVG/PNG export, and zero account nag.',
		sourceUrl: 'https://github.com/excalidraw/excalidraw',
		homepageUrl: 'https://excalidraw.com',
		creatorName: 'Excalidraw Team',
		creatorUrl: 'https://github.com/excalidraw',
		substackId: 'sub_knowledge',
		submittedById: 'user_mira',
		license: 'MIT',
		tags: ['diagrams', 'whiteboard', 'self-hosted', 'local-first'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Static frontend container (~20 MB RAM).',
		installRecommended: `services:
  excalidraw:
    image: excalidraw/excalidraw:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:5000:80"`,
		recommendCount: 47,
		visibilityCount: 22,
		loveCount: 54,
		downloadsCount: 2110,
		hoursOld: 8
	},
	{
		id: 'proj_nextcloud',
		slug: 'nextcloud',
		name: 'Nextcloud',
		tagline: 'Complete self-hosted alternative to Google Drive, Calendar, Contacts, and Docs.',
		description:
			'Own your files, WebDAV/CalDAV/CardDAV sync, and team collaboration on your own hardware.',
		sourceUrl: 'https://github.com/nextcloud/server',
		homepageUrl: 'https://nextcloud.com',
		creatorName: 'Nextcloud GmbH',
		creatorUrl: 'https://github.com/nextcloud',
		substackId: 'sub_storage',
		submittedById: 'user_kade',
		license: 'AGPL-3.0',
		tags: ['cloud', 'files', 'caldav', 'self-hosted'],
		platforms: ['linux', 'docker', 'android', 'ios', 'macos', 'windows', 'web'],
		hardwareNotes: '2+ GB RAM recommended with Postgres + Redis.',
		installRecommended: `services:
  nextcloud:
    image: nextcloud:stable
    restart: unless-stopped
    ports:
      - "127.0.0.1:8080:80"`,
		recommendCount: 43,
		visibilityCount: 17,
		loveCount: 41,
		downloadsCount: 2890,
		hoursOld: 15
	},
	{
		id: 'proj_signal',
		slug: 'signal',
		name: 'Signal',
		tagline: 'Gold-standard open-source E2EE private messenger with zero metadata hoarding.',
		description:
			'Non-profit encrypted messaging, voice, and video calls across mobile and desktop without ads or trackers.',
		sourceUrl: 'https://github.com/signalapp',
		homepageUrl: 'https://signal.org',
		creatorName: 'Signal Foundation',
		creatorUrl: 'https://signal.org',
		substackId: 'sub_security',
		submittedById: 'user_vex',
		license: 'AGPL-3.0',
		tags: ['messaging', 'e2ee', 'privacy', 'mobile'],
		platforms: ['android', 'ios', 'linux', 'macos', 'windows'],
		hardwareNotes: 'Native mobile + desktop clients.',
		installEasy: 'yay -S --needed signal-desktop',
		recommendCount: 57,
		visibilityCount: 21,
		loveCount: 64,
		downloadsCount: 3910,
		hoursOld: 10
	},
	{
		id: 'proj_matrix_element',
		slug: 'element-matrix',
		name: 'Element (Matrix)',
		tagline: 'Federated, self-hostable E2EE chat and voice rooms nobody can rug-pull.',
		description:
			'Open protocol alternative to Discord/Slack with bridges to IRC, Signal, and Telegram.',
		sourceUrl: 'https://github.com/element-hq/element-web',
		homepageUrl: 'https://element.io',
		creatorName: 'Element / Matrix.org',
		creatorUrl: 'https://github.com/element-hq',
		substackId: 'sub_tools',
		submittedById: 'user_vex',
		license: 'Apache-2.0',
		tags: ['matrix', 'chat', 'federated', 'e2ee'],
		platforms: ['linux', 'macos', 'windows', 'android', 'ios', 'docker', 'web'],
		hardwareNotes: 'Pairs with self-hosted Synapse, Dendrite, or Conduit homeservers.',
		installEasy: 'yay -S --needed element-desktop',
		recommendCount: 35,
		visibilityCount: 18,
		loveCount: 37,
		downloadsCount: 1490,
		hoursOld: 13
	},
	{
		id: 'proj_zig',
		slug: 'zig',
		name: 'Zig',
		tagline: 'Clean systems programming language and drop-in C/C++ cross-compiler with zero hidden magic.',
		description:
			'Powers Ghostty, Bun, and TigerBeetle with explicit memory control, comptime, and effortless cross-compilation.',
		sourceUrl: 'https://github.com/ziglang/zig',
		homepageUrl: 'https://ziglang.org',
		creatorName: 'Zig Software Foundation',
		creatorUrl: 'https://github.com/ziglang',
		substackId: 'sub_tools',
		submittedById: 'user_vex',
		license: 'MIT',
		tags: ['systems', 'compiler', 'zig', 'cross-compile'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Single tarball; cross-compiles to x86_64/arm64 Linux/macOS/Windows out of the box.',
		installEasy: 'yay -S --needed zig',
		recommendCount: 44,
		visibilityCount: 25,
		loveCount: 50,
		downloadsCount: 1830,
		hoursOld: 7
	},
	{
		id: 'proj_rust_cargo',
		slug: 'rust-cargo',
		name: 'Rust & Cargo',
		tagline: 'Memory-safe systems language and toolchain powering half the fast CLI tools on this site.',
		description:
			'Zero-cost abstractions, rock-solid package management via Cargo, and native binaries that do not leak memory or ship a 300 MB runtime.',
		sourceUrl: 'https://github.com/rust-lang/rust',
		homepageUrl: 'https://www.rust-lang.org',
		creatorName: 'Rust Foundation',
		creatorUrl: 'https://github.com/rust-lang',
		substackId: 'sub_tools',
		submittedById: 'user_founder',
		license: 'MIT',
		tags: ['rust', 'systems', 'compiler', 'cargo'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Install via rustup across x86_64 and ARM64.',
		installEasy: "curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh",
		recommendCount: 60,
		visibilityCount: 23,
		loveCount: 66,
		downloadsCount: 4120,
		hoursOld: 11
	}
];

const WAVE3_STACKS = [
	{
		id: 'stack_re_packet_lab',
		slug: 'reverse-engineering-packet-lab',
		name: 'Reverse Engineering & Packet Sniffing Lab',
		purpose: 'Disassemble sketchy binaries, intercept HTTPS APIs, and dissect LAN packets without paying enterprise extortion fees.',
		description:
			'Combines Ghidra, radare2, mitmproxy, Wireshark, and Nmap inside an isolated Linux or FreeBSD VM.',
		tier: 'community' as const,
		substackId: 'sub_security',
		createdById: 'user_vex',
		installGuide: 'Install Ghidra, radare2, mitmproxy, Wireshark, and Nmap inside an isolated KVM/FreeBSD sandbox.',
		recommendCount: 42,
		visibilityCount: 29,
		loveCount: 48,
		downloadsCount: 1290,
		usedInLabsCount: 19,
		hoursOld: 4,
		items: [
			{ projectId: 'proj_ghidra', role: 'GUI Decompiler' },
			{ projectId: 'proj_radare2', role: 'CLI Binary Analysis' },
			{ projectId: 'proj_mitmproxy', role: 'HTTPS API Inspector' },
			{ projectId: 'proj_wireshark', role: 'Packet Dissector' },
			{ projectId: 'proj_nmap', role: 'LAN Port Scanner' },
			{ projectId: 'proj_freebsd', role: 'Isolated Sandbox VM' }
		]
	},
	{
		id: 'stack_zero_sub_video',
		slug: 'zero-sub-video-creator-studio',
		name: 'Zero-Subscription Video & 3D Studio',
		purpose: 'Record, edit, transcode, and render 3D video without paying Adobe a single goddamn cent.',
		description:
			'OBS Studio + Kdenlive + Blender + FFmpeg + mpv + yt-dlp running natively on Linux, macOS, or Windows.',
		tier: 'official' as const,
		substackId: 'sub_media',
		createdById: 'user_mira',
		installGuide: 'Install OBS Studio, Kdenlive, Blender, FFmpeg, mpv, and yt-dlp via your package manager.',
		recommendCount: 51,
		visibilityCount: 31,
		loveCount: 62,
		downloadsCount: 2140,
		usedInLabsCount: 34,
		hoursOld: 3,
		items: [
			{ projectId: 'proj_obs', role: 'Screen Capture & Stream' },
			{ projectId: 'proj_kdenlive', role: 'Timeline Video Editor' },
			{ projectId: 'proj_blender', role: '3D & Motion Graphics' },
			{ projectId: 'proj_ffmpeg', role: 'Hardware Transcoding' },
			{ projectId: 'proj_mpv', role: 'Playback & QA' },
			{ projectId: 'proj_ytdlp', role: 'Media Archiving' }
		]
	},
	{
		id: 'stack_fast_toolchain',
		slug: 'modern-fast-dev-toolchain',
		name: 'Absurdly Fast Native Dev Toolchain',
		purpose: 'Replace slow legacy dev tooling with Rust and Zig native binaries that execute in milliseconds.',
		description:
			'Ghostty + Zed + uv + Ruff + Bun + Just + Yazi + ripgrep for sub-second feedback loops.',
		tier: 'official' as const,
		substackId: 'sub_tools',
		createdById: 'user_founder',
		installGuide: 'Install Ghostty, Zed, uv, Ruff, Bun, just, Yazi, and ripgrep natively on Linux or macOS.',
		recommendCount: 57,
		visibilityCount: 36,
		loveCount: 66,
		downloadsCount: 2480,
		usedInLabsCount: 41,
		hoursOld: 2,
		items: [
			{ projectId: 'proj_ghostty', role: 'Zig GPU Terminal' },
			{ projectId: 'proj_zed', role: 'Rust GPU Editor' },
			{ projectId: 'proj_uv', role: 'Instant Python Env' },
			{ projectId: 'proj_ruff', role: 'Instant Python Lint' },
			{ projectId: 'proj_bun', role: 'Fast JS/TS Runtime' },
			{ projectId: 'proj_just', role: 'Recipe Runner' },
			{ projectId: 'proj_yazi', role: 'Async File Manager' },
			{ projectId: 'proj_ripgrep', role: 'Regex Code Search' }
		]
	},
	{
		id: 'stack_indie_gamedev',
		slug: 'indie-gamedev-3d-sandbox',
		name: 'Zero-Royalty Indie Game Dev Stack',
		purpose: 'Ship 2D and 3D games with zero engine royalties, local Git hosting, and clean asset pipelines.',
		description:
			'Godot Engine + Blender + Kdenlive + Excalidraw + Forgejo so you own 100% of your game and tooling.',
		tier: 'community' as const,
		substackId: 'sub_tools',
		createdById: 'user_mira',
		installGuide: 'Pair Godot 4 + Blender for assets, Excalidraw for level/system sketches, and Forgejo for Git LFS.',
		recommendCount: 44,
		visibilityCount: 25,
		loveCount: 53,
		downloadsCount: 1620,
		usedInLabsCount: 23,
		hoursOld: 6,
		items: [
			{ projectId: 'proj_godot', role: 'Game Engine' },
			{ projectId: 'proj_blender', role: '3D Assets & Rigging' },
			{ projectId: 'proj_excalidraw', role: 'Design Whiteboard' },
			{ projectId: 'proj_kdenlive', role: 'Trailers & Clips' },
			{ projectId: 'proj_forgejo', role: 'Private Git + LFS' }
		]
	},
	{
		id: 'stack_rescue_usb',
		slug: 'sysadmin-rescue-usb-kit',
		name: 'Emergency Sysadmin Rescue USB Kit',
		purpose: 'One multiboot Ventoy stick with every ISO and diagnostic tool you need when a box refuses to boot.',
		description:
			'Ventoy + GParted + Arch Linux + NixOS + Wireshark + Nmap for fast bare-metal recovery and installs.',
		tier: 'community' as const,
		substackId: 'sub_utilities',
		createdById: 'user_kade',
		installGuide: 'Install Ventoy to a 64 GB USB drive and drop Arch, NixOS, Proxmox, and GParted Live ISOs onto it.',
		recommendCount: 49,
		visibilityCount: 28,
		loveCount: 56,
		downloadsCount: 1870,
		usedInLabsCount: 37,
		hoursOld: 5,
		items: [
			{ projectId: 'proj_ventoy', role: 'Multiboot USB Loader' },
			{ projectId: 'proj_gparted', role: 'Disk Partition Rescue' },
			{ projectId: 'proj_arch_linux', role: 'Live Recovery Shell' },
			{ projectId: 'proj_nixos', role: 'Declarative Reinstall' },
			{ projectId: 'proj_wireshark', role: 'Network Diagnostics' },
			{ projectId: 'proj_nmap', role: 'Host Discovery' }
		]
	},
	{
		id: 'stack_anti_bigtech',
		slug: 'anti-big-tech-comms-suite',
		name: 'Anti-Big-Tech Comms & Personal Cloud',
		purpose: 'Self-hosted files, diagrams, passwords, and encrypted chat that no corporation can lock you out of.',
		description:
			'Nextcloud + Signal + Element/Matrix + Vaultwarden + Excalidraw connected privately over Tailscale.',
		tier: 'community' as const,
		substackId: 'sub_security',
		createdById: 'user_vex',
		installGuide: 'Host Nextcloud, Vaultwarden, and Excalidraw behind Caddy + Tailscale; pair with Signal and Element.',
		recommendCount: 46,
		visibilityCount: 27,
		loveCount: 52,
		downloadsCount: 1710,
		usedInLabsCount: 28,
		hoursOld: 7,
		items: [
			{ projectId: 'proj_nextcloud', role: 'Personal Cloud' },
			{ projectId: 'proj_signal', role: 'Private Messenger' },
			{ projectId: 'proj_matrix_element', role: 'Federated Chat' },
			{ projectId: 'proj_vaultwarden', role: 'Password Vault' },
			{ projectId: 'proj_excalidraw', role: 'Private Whiteboard' },
			{ projectId: 'proj_tailscale', role: 'Private Mesh' }
		]
	}
];

const WAVE3_ALT_PAIRS = [
	{
		id: 'mpv_vlc',
		a: 'proj_mpv',
		b: 'proj_vlc',
		reasonAtoB: 'Full point-and-click GUI, built-in disc/stream menus, and native iOS app',
		reasonBtoA: 'Zero-bloat keyboard-driven Vulkan/VAAPI player with Lua scripting and yt-dlp built in',
		upvotes: 49
	},
	{
		id: 'ghidra_radare2',
		a: 'proj_ghidra',
		b: 'proj_radare2',
		reasonAtoB: 'Pure C terminal framework that runs over SSH with zero JVM bloat',
		reasonBtoA: 'Full graphical C decompiler and collaborative reverse-engineering GUI',
		upvotes: 36
	},
	{
		id: 'helix_neovim',
		a: 'proj_helix',
		b: 'proj_neovim',
		reasonAtoB: 'Massive Lua plugin ecosystem and traditional Vim verb-noun muscle memory',
		reasonBtoA: 'Zero-config Rust binary with Tree-sitter, LSP, and multi-cursor working on minute one',
		upvotes: 44
	},
	{
		id: 'signal_matrix',
		a: 'proj_signal',
		b: 'proj_matrix_element',
		reasonAtoB: 'Self-hostable federated rooms with IRC/Slack bridges and no phone number required',
		reasonBtoA: 'Effortless consumer UX and gold-standard E2EE for talking to normal humans',
		upvotes: 39
	},
	{
		id: 'nixos_arch',
		a: 'proj_nixos',
		b: 'proj_arch_linux',
		reasonAtoB: 'Standard FHS Linux filesystem, instant AUR access, and zero Nix language learning curve',
		reasonBtoA: 'Declarative whole-system config with atomic boot-menu rollbacks when shit breaks',
		upvotes: 47
	},
	{
		id: 'nextcloud_syncthing',
		a: 'proj_nextcloud',
		b: 'proj_syncthing',
		reasonAtoB: 'Zero-server P2P folder sync in 50 MB RAM without PHP/Postgres maintenance',
		reasonBtoA: 'Full browser UI, share links, CalDAV/CardDAV, and collaborative docs',
		upvotes: 41
	},
	{
		id: 'zig_rust',
		a: 'proj_zig',
		b: 'proj_rust_cargo',
		reasonAtoB: 'Compile-time borrow checker memory safety and huge crates.io ecosystem',
		reasonBtoA: 'Tiny language spec, seamless C interop, and effortless built-in cross-compilation',
		upvotes: 38
	}
];

const UNFILTERED_COMMENTS = [
	{
		id: 'cmt_w3_uv_1',
		targetId: 'proj_uv',
		authorId: 'user_mira',
		body: 'Switching from pip + poetry to uv felt like going from a Honda Civic with three flat tires to a fucking fighter jet. Zero reason to touch pip ever again.',
		hoursOld: 1
	},
	{
		id: 'cmt_w3_uv_2',
		targetId: 'proj_uv',
		authorId: 'user_vex',
		body: 'Resolved a 90-package ML env in 0.4 seconds. Python packaging was a crime scene for 15 years and Astral just fixed it.',
		hoursOld: 1
	},
	{
		id: 'cmt_w3_ytdlp_1',
		targetId: 'proj_ytdlp',
		authorId: 'user_founder',
		body: 'The maintainers of yt-dlp are absolute fucking legends. Site breaks a parser at 2am and there is a patch merged before breakfast.',
		hoursOld: 2
	},
	{
		id: 'cmt_w3_ffmpeg_1',
		targetId: 'proj_ffmpeg',
		authorId: 'user_kade',
		body: 'Nobody on earth actually remembers FFmpeg flags from memory, we all just copy-paste the same incantation and pray. Still the greatest piece of software ever written.',
		hoursOld: 3
	},
	{
		id: 'cmt_w3_ventoy_1',
		targetId: 'proj_ventoy',
		authorId: 'user_kade',
		body: 'Used to burn through thumb drives like a goddamn idiot before Ventoy. Now one 128GB stick holds Arch, Omarchy, Proxmox, FreeBSD, and GParted.',
		hoursOld: 3
	},
	{
		id: 'cmt_w3_immich_1',
		targetId: 'proj_immich',
		authorId: 'user_founder',
		body: 'Killed my Google Photos subscription dead. Mobile backup over Tailscale just works and the CLIP search is scary good.',
		hoursOld: 2
	},
	{
		id: 'cmt_w3_immich_2',
		targetId: 'proj_immich',
		authorId: 'user_kade',
		body: 'Moved ML off my Celeron NAS onto an x86 box and now it chews through 40,000 photos without breaking a sweat. Worth every damn second of setup.',
		hoursOld: 4
	},
	{
		id: 'cmt_w3_tailscale_1',
		targetId: 'proj_tailscale',
		authorId: 'user_founder',
		body: 'Zero open router ports, instant access to every VM, NAS, and desktop from my phone. Opening raw ports to the public internet in 2026 is asking to get wrecked.',
		hoursOld: 2
	},
	{
		id: 'cmt_w3_ghostty_1',
		targetId: 'proj_ghostty',
		authorId: 'user_mira',
		body: 'Native GTK4 on Linux, native SwiftUI on macOS, zero Electron garbage. Finally a terminal that feels fast as hell right out of the box.',
		hoursOld: 2
	},
	{
		id: 'cmt_w3_zed_1',
		targetId: 'proj_zed',
		authorId: 'user_vex',
		body: 'Opening VS Code after using Zed feels like wading through wet cement. 120fps scrolling on a 50k-line file is addictive.',
		hoursOld: 3
	},
	{
		id: 'cmt_w3_nixos_1',
		targetId: 'proj_nixos',
		authorId: 'user_vex',
		body: 'The docs will make you want to throw your laptop out the window for the first two weeks, and then you will never want to configure a server imperatively again.',
		hoursOld: 4
	},
	{
		id: 'cmt_w3_wireshark_1',
		targetId: 'proj_wireshark',
		authorId: 'user_vex',
		body: 'Every time someone swears their firewall rule is fine, five seconds in Wireshark proves it is full of shit.',
		hoursOld: 5
	},
	{
		id: 'cmt_w3_proxmox_1',
		targetId: 'proj_proxmox',
		authorId: 'user_kade',
		body: 'Broadcom nuked VMware pricing and handed Proxmox the entire homelab and SMB market on a silver platter. ZFS snapshots before dumb experiments have saved my ass 50 times.',
		hoursOld: 4
	},
	{
		id: 'cmt_w3_jellyfin_1',
		targetId: 'proj_jellyfin',
		authorId: 'user_founder',
		body: 'No subscription nag, no account phone-home, no "watch our ad-supported garbage" bloat. Just your fucking media, hardware transcoded on your own box.',
		hoursOld: 3
	},
	{
		id: 'cmt_w3_vaultwarden_1',
		targetId: 'proj_vaultwarden',
		authorId: 'user_kade',
		body: '30 MB of RAM on a free micro VM and works with every official Bitwarden app plus rbw in the terminal. Easily the highest ROI self-hosted container.',
		hoursOld: 5
	},
	{
		id: 'cmt_w3_localsend_1',
		targetId: 'proj_localsend',
		authorId: 'user_mira',
		body: 'Why the hell did it take 15 years for someone to make AirDrop that works between Linux, Android, Windows, and macOS without an account? Instant install on every device.',
		hoursOld: 3
	},
	{
		id: 'cmt_w3_ollama_1',
		targetId: 'proj_ollama',
		authorId: 'user_mira',
		body: 'Still love raw llama.cpp for squeezing every last token/sec, but Ollama is unbeatable when you just want to pull a model and get shit done in 10 seconds.',
		hoursOld: 3
	},
	{
		id: 'cmt_w3_godot_1',
		targetId: 'proj_godot',
		authorId: 'user_mira',
		body: 'A 100 MB single executable that opens faster than Unity even shows its splash screen, and nobody is going to randomly charge you per install.',
		hoursOld: 5
	},
	{
		id: 'cmt_w3_mpv_1',
		targetId: 'proj_mpv',
		authorId: 'user_vex',
		body: 'No bloated menus, no skin store bullshit, just hardware-decoded pixels and instant seeking.',
		hoursOld: 6
	},
	{
		id: 'cmt_w3_bazzite_1',
		targetId: 'proj_bazzite',
		authorId: 'user_kade',
		body: 'Put this on my living room box and completely nuked Windows 11. Zero Copilot ads, zero forced reboots in the middle of a match.',
		hoursOld: 3
	}
];

export async function seedWave3(db: LibSQLDatabase<typeof schema>) {
	const now = new Date();
	const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000);

	for (const p of WAVE3_PROJECTS) {
		await db
			.insert(projects)
			.values({
				id: p.id,
				slug: p.slug,
				name: p.name,
				tagline: p.tagline,
				description: p.description,
				sourceUrl: p.sourceUrl,
				homepageUrl: p.homepageUrl ?? null,
				creatorName: p.creatorName,
				creatorUrl: p.creatorUrl,
				substackId: p.substackId,
				feedSource: 'people',
				sourceOrigin: 'community',
				submittedById: p.submittedById,
				license: p.license,
				tags: JSON.stringify(p.tags),
				platforms: JSON.stringify(p.platforms),
				hardwareNotes: p.hardwareNotes,
				installEasy: p.installEasy ?? null,
				installRecommended: p.installRecommended ?? null,
				installManual: p.installManual ?? null,
				recommendCount: p.recommendCount,
				visibilityCount: p.visibilityCount,
				loveCount: p.loveCount,
				downloadsCount: p.downloadsCount,
				commentCount: 0,
				createdAt: hoursAgo(p.hoursOld),
				updatedAt: hoursAgo(Math.max(1, Math.floor(p.hoursOld / 2)))
			})
			.onConflictDoNothing();
	}

	let stackLinks = 0;
	for (const s of WAVE3_STACKS) {
		await db
			.insert(stacks)
			.values({
				id: s.id,
				slug: s.slug,
				name: s.name,
				purpose: s.purpose,
				description: s.description,
				tier: s.tier,
				substackId: s.substackId,
				createdById: s.createdById,
				installGuide: s.installGuide,
				recommendCount: s.recommendCount,
				visibilityCount: s.visibilityCount,
				loveCount: s.loveCount,
				downloadsCount: s.downloadsCount,
				usedInLabsCount: s.usedInLabsCount,
				status: 'active',
				createdAt: hoursAgo(s.hoursOld),
				updatedAt: hoursAgo(Math.max(1, Math.floor(s.hoursOld / 2)))
			})
			.onConflictDoNothing();

		for (let i = 0; i < s.items.length; i++) {
			const it = s.items[i];
			await db
				.insert(stackItems)
				.values({
					id: `si_${s.id}_${it.projectId}`,
					stackId: s.id,
					projectId: it.projectId,
					role: it.role,
					sortOrder: i + 1
				})
				.onConflictDoNothing();
			stackLinks += 1;
		}
	}

	for (const pair of WAVE3_ALT_PAIRS) {
		await db
			.insert(projectAlternatives)
			.values([
				{
					id: `alt_${pair.id}_ab`,
					projectId: pair.a,
					alternativeProjectId: pair.b,
					reason: pair.reasonAtoB,
					upvotes: pair.upvotes,
					createdAt: now
				},
				{
					id: `alt_${pair.id}_ba`,
					projectId: pair.b,
					alternativeProjectId: pair.a,
					reason: pair.reasonBtoA,
					upvotes: Math.max(1, pair.upvotes - 2),
					createdAt: now
				}
			])
			.onConflictDoNothing();
	}

	let commentsInserted = 0;
	for (const c of UNFILTERED_COMMENTS) {
		const existing = await db
			.select({ id: comments.id })
			.from(comments)
			.where(eq(comments.id, c.id))
			.limit(1);

		if (existing.length === 0) {
			await db.insert(comments).values({
				id: c.id,
				targetType: 'project',
				targetId: c.targetId,
				authorId: c.authorId,
				body: c.body,
				status: 'active',
				createdAt: hoursAgo(c.hoursOld),
				updatedAt: hoursAgo(c.hoursOld)
			});

			await db
				.update(projects)
				.set({ commentCount: sql`${projects.commentCount} + 1` })
				.where(eq(projects.id, c.targetId));

			commentsInserted += 1;
		}
	}

	return {
		projects: WAVE3_PROJECTS.length,
		stacks: WAVE3_STACKS.length,
		stackLinks,
		altEdges: WAVE3_ALT_PAIRS.length * 2,
		commentsInserted
	};
}
