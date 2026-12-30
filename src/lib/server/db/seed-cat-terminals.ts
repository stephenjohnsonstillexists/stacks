import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import * as schema from './schema';
import { projectAlternatives, projects, stackItems, stacks } from './schema';

interface TerminalProject {
	id: string;
	slug: string;
	name: string;
	tagline: string;
	description: string;
	sourceUrl: string;
	homepageUrl?: string;
	creatorName: string;
	creatorUrl: string;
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

const TERMINAL_PROJECTS: TerminalProject[] = [
	// === Terminal Emulators ===
	{
		id: 'proj_alacritty',
		slug: 'alacritty',
		name: 'Alacritty',
		tagline: 'Cross-platform, OpenGL GPU-accelerated Rust terminal built purely for raw speed.',
		description:
			'No tabs, no splits, no bloat: delegates multiplexing to tmux/Zellij and focuses 100% on minimal latency and crisp TOML config.',
		sourceUrl: 'https://github.com/alacritty/alacritty',
		homepageUrl: 'https://alacritty.org',
		creatorName: 'Alacritty Contributors',
		creatorUrl: 'https://github.com/alacritty',
		submittedById: 'user_vex',
		license: 'Apache-2.0',
		tags: ['terminal', 'rust', 'gpu', 'minimal'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'OpenGL ES 2.0+; native Wayland and Apple Silicon support.',
		installEasy: 'yay -S --needed alacritty',
		installRecommended: 'brew install --cask alacritty',
		recommendCount: 54,
		visibilityCount: 22,
		loveCount: 59,
		downloadsCount: 3420,
		hoursOld: 4
	},
	{
		id: 'proj_wezterm',
		slug: 'wezterm',
		name: 'WezTerm',
		tagline: 'GPU-accelerated Rust terminal emulator and built-in multiplexer configured in Lua.',
		description:
			'Combines a fast WebGPU/OpenGL terminal with native SSH domains, multiplexing, ligatures, and image protocols without needing tmux.',
		sourceUrl: 'https://github.com/wezterm/wezterm',
		homepageUrl: 'https://wezterm.org',
		creatorName: 'Wez Furlong',
		creatorUrl: 'https://github.com/wez',
		submittedById: 'user_mira',
		license: 'MIT',
		tags: ['terminal', 'rust', 'lua', 'multiplexer'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'WebGPU/OpenGL acceleration across Linux, macOS, and Windows.',
		installEasy: 'yay -S --needed wezterm',
		installRecommended: 'brew install --cask wezterm',
		recommendCount: 52,
		visibilityCount: 27,
		loveCount: 60,
		downloadsCount: 2890,
		hoursOld: 3
	},
	{
		id: 'proj_rio',
		slug: 'rio',
		name: 'Rio Terminal',
		tagline: 'Hardware-accelerated Rust/WebGPU terminal built for high-refresh-rate monitors.',
		description:
			'Modern Rust terminal supporting Sixel/iTerm2 images, retro shaders, splits, and smooth 120Hz+ rendering.',
		sourceUrl: 'https://github.com/raphamorim/rio',
		homepageUrl: 'https://rioterm.com',
		creatorName: 'Raphael Amorim',
		creatorUrl: 'https://github.com/raphamorim',
		submittedById: 'user_mira',
		license: 'MIT',
		tags: ['terminal', 'rust', 'webgpu', 'fast'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Uses WebGPU (Vulkan/Metal/DX12) with OpenGL fallback.',
		installEasy: 'yay -S --needed rio',
		recommendCount: 28,
		visibilityCount: 23,
		loveCount: 32,
		downloadsCount: 870,
		hoursOld: 5
	},
	{
		id: 'proj_warp',
		slug: 'warp',
		name: 'Warp',
		tagline: 'Modern Rust GPU terminal with IDE-style input editing, command blocks, and AI workflows.',
		description:
			'Groups commands and output into copyable blocks with modern text selection, workflows, and optional AI command help.',
		sourceUrl: 'https://www.warp.dev',
		homepageUrl: 'https://www.warp.dev',
		creatorName: 'Warp',
		creatorUrl: 'https://www.warp.dev',
		submittedById: 'user_founder',
		license: 'Proprietary (Free Tier)',
		tags: ['terminal', 'rust', 'blocks', 'ai'],
		platforms: ['linux', 'macos', 'windows'],
		hardwareNotes: 'Native Metal/Vulkan GPU rendering.',
		installEasy: 'yay -S --needed warp-terminal-bin',
		recommendCount: 34,
		visibilityCount: 19,
		loveCount: 36,
		downloadsCount: 2240,
		hoursOld: 9
	},
	{
		id: 'proj_iterm2',
		slug: 'iterm2',
		name: 'iTerm2',
		tagline: 'The legendary, battle-tested power-user terminal emulator for macOS.',
		description:
			'Deep tmux integration, split panes, triggers, shell integration, password manager hooks, and Metal GPU acceleration.',
		sourceUrl: 'https://github.com/gnachman/iTerm2',
		homepageUrl: 'https://iterm2.com',
		creatorName: 'George Nachman',
		creatorUrl: 'https://github.com/gnachman',
		submittedById: 'user_mira',
		license: 'GPL-2.0',
		tags: ['terminal', 'macos', 'tmux', 'classic'],
		platforms: ['macos'],
		hardwareNotes: 'macOS native (Apple Silicon and Intel) with Metal renderer.',
		installEasy: 'brew install --cask iterm2',
		recommendCount: 51,
		visibilityCount: 15,
		loveCount: 53,
		downloadsCount: 3980,
		hoursOld: 12
	},
	{
		id: 'proj_windows_terminal',
		slug: 'windows-terminal',
		name: 'Windows Terminal',
		tagline: 'Modern DirectX GPU-accelerated tabbed terminal for PowerShell, WSL2, and OpenSSH.',
		description:
			'Microsoft open-source terminal replacing the ancient cmd.exe window with split panes, custom shaders, and JSON profiles.',
		sourceUrl: 'https://github.com/microsoft/terminal',
		creatorName: 'Microsoft',
		creatorUrl: 'https://github.com/microsoft',
		submittedById: 'user_kade',
		license: 'MIT',
		tags: ['terminal', 'windows', 'wsl', 'gpu'],
		platforms: ['windows'],
		hardwareNotes: 'Windows 10/11 with DirectWrite/DirectX GPU text rendering.',
		installEasy: 'winget install Microsoft.WindowsTerminal',
		recommendCount: 45,
		visibilityCount: 14,
		loveCount: 44,
		downloadsCount: 3650,
		hoursOld: 14
	},
	{
		id: 'proj_konsole',
		slug: 'konsole',
		name: 'Konsole',
		tagline: 'KDE rock-solid Linux terminal with profiles, split views, and zero nonsense.',
		description:
			'Full-featured Qt terminal emulator supporting Sixel graphics, SSH bookmark profiles, and deep KDE integration.',
		sourceUrl: 'https://invent.kde.org/utilities/konsole',
		homepageUrl: 'https://konsole.kde.org',
		creatorName: 'KDE Community',
		creatorUrl: 'https://kde.org',
		submittedById: 'user_kade',
		license: 'GPL-2.0',
		tags: ['terminal', 'kde', 'linux', 'qt'],
		platforms: ['linux', 'freebsd'],
		hardwareNotes: 'Native Wayland and X11 on Linux and FreeBSD.',
		installEasy: 'yay -S --needed konsole',
		recommendCount: 31,
		visibilityCount: 11,
		loveCount: 32,
		downloadsCount: 1840,
		hoursOld: 16
	},
	{
		id: 'proj_ptyxis',
		slug: 'ptyxis',
		name: 'Ptyxis',
		tagline: 'Fast GTK4/Wayland container-first terminal built for Podman, Distrobox, and Toolbx.',
		description:
			'Detects container sessions automatically with color-coded headers, fast startup, and clean libadwaita styling.',
		sourceUrl: 'https://gitlab.gnome.org/chergert/ptyxis',
		creatorName: 'Christian Hergert',
		creatorUrl: 'https://gitlab.gnome.org/chergert',
		submittedById: 'user_kade',
		license: 'GPL-3.0',
		tags: ['terminal', 'gtk4', 'containers', 'wayland'],
		platforms: ['linux'],
		hardwareNotes: 'Native Wayland/GTK4; ideal for Fedora Atomic, Bazzite, and Arch.',
		installEasy: 'yay -S --needed ptyxis',
		recommendCount: 29,
		visibilityCount: 21,
		loveCount: 33,
		downloadsCount: 790,
		hoursOld: 6
	},
	{
		id: 'proj_tilix',
		slug: 'tilix',
		name: 'Tilix',
		tagline: 'Tiling GTK3 terminal emulator with drag-and-drop splits and Quake dropdown mode.',
		description:
			'Arrange terminals horizontally or vertically, synchronize input across panes, and save reusable workspace layouts.',
		sourceUrl: 'https://github.com/gnunn1/tilix',
		homepageUrl: 'https://gnunn1.github.io/tilix-web/',
		creatorName: 'Gerald Nunn',
		creatorUrl: 'https://github.com/gnunn1',
		submittedById: 'user_kade',
		license: 'MPL-2.0',
		tags: ['terminal', 'tiling', 'linux', 'quake'],
		platforms: ['linux', 'freebsd'],
		hardwareNotes: 'GTK3/VTE based; works on X11 and Wayland.',
		installEasy: 'yay -S --needed tilix',
		recommendCount: 24,
		visibilityCount: 10,
		loveCount: 25,
		downloadsCount: 1120,
		hoursOld: 18
	},
	{
		id: 'proj_suckless_st',
		slug: 'suckless-st',
		name: 'st (suckless terminal)',
		tagline: 'Ultra-minimalist C terminal configured by patching and compiling config.h yourself.',
		description:
			'Under 5,000 lines of C for Unix purists who want sub-millisecond startup, tiny RAM usage, and total source-level control.',
		sourceUrl: 'https://git.suckless.org/st/',
		homepageUrl: 'https://st.suckless.org',
		creatorName: 'suckless.org',
		creatorUrl: 'https://suckless.org',
		submittedById: 'user_vex',
		license: 'MIT',
		tags: ['terminal', 'suckless', 'c', 'minimal'],
		platforms: ['linux', 'freebsd'],
		hardwareNotes: 'X11; compiles in 1 second with gcc/clang.',
		installManual: 'git clone https://git.suckless.org/st && cd st && sudo make clean install',
		recommendCount: 30,
		visibilityCount: 16,
		loveCount: 35,
		downloadsCount: 1340,
		hoursOld: 15
	},
	{
		id: 'proj_contour',
		slug: 'contour',
		name: 'Contour',
		tagline: 'Modern C++20 GPU terminal with Sixel graphics, ligatures, and strict VT compliance.',
		description:
			'Engineered for high throughput, complex Unicode/emoji shaping, and crisp OpenGL font rendering across desktop OSes.',
		sourceUrl: 'https://github.com/contour-terminal/contour',
		homepageUrl: 'https://contourterminal.org',
		creatorName: 'Christian Parpart',
		creatorUrl: 'https://github.com/christianparpart',
		submittedById: 'user_mira',
		license: 'Apache-2.0',
		tags: ['terminal', 'cpp', 'sixel', 'gpu'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'OpenGL 3.3+ GPU rendering.',
		installEasy: 'yay -S --needed contour',
		recommendCount: 22,
		visibilityCount: 17,
		loveCount: 24,
		downloadsCount: 640,
		hoursOld: 10
	},
	{
		id: 'proj_tabby',
		slug: 'tabby',
		name: 'Tabby',
		tagline: 'Highly configurable cross-platform terminal, SSH, SFTP, and serial port client.',
		description:
			'Includes built-in SFTP file transfer, Zmodem, serial console for switches/routers, and synced SSH connection profiles.',
		sourceUrl: 'https://github.com/Eugeny/tabby',
		homepageUrl: 'https://tabby.sh',
		creatorName: 'Eugene Pankov',
		creatorUrl: 'https://github.com/Eugeny',
		submittedById: 'user_kade',
		license: 'MIT',
		tags: ['terminal', 'ssh', 'sftp', 'serial'],
		platforms: ['linux', 'macos', 'windows'],
		hardwareNotes: 'Electron-based; heavier RAM than Kitty/Foot, but loaded with SSH/serial conveniences.',
		installEasy: 'yay -S --needed tabby-bin',
		recommendCount: 33,
		visibilityCount: 16,
		loveCount: 34,
		downloadsCount: 1920,
		hoursOld: 13
	},
	{
		id: 'proj_wave_terminal',
		slug: 'wave-terminal',
		name: 'Wave Terminal',
		tagline: 'Open-source graphical terminal blending CLI with inline file previews, charts, and remote SSH.',
		description:
			'Lets you edit remote files, preview markdown/images/CSVs, and run local or SSH shells inside one workspace.',
		sourceUrl: 'https://github.com/wavetermdev/waveterm',
		homepageUrl: 'https://www.waveterm.dev',
		creatorName: 'Wave Terminal',
		creatorUrl: 'https://github.com/wavetermdev',
		submittedById: 'user_mira',
		license: 'Apache-2.0',
		tags: ['terminal', 'ssh', 'hybrid', 'previews'],
		platforms: ['linux', 'macos', 'windows'],
		hardwareNotes: 'Cross-platform desktop app.',
		installEasy: 'yay -S --needed waveterm-bin',
		recommendCount: 27,
		visibilityCount: 22,
		loveCount: 31,
		downloadsCount: 920,
		hoursOld: 6
	},
	{
		id: 'proj_cool_retro_term',
		slug: 'cool-retro-term',
		name: 'cool-retro-term',
		tagline: 'Authentic phosphor amber/green CRT scanline terminal emulator for pure 1980s hacker energy.',
		description:
			'GPU shader-driven CRT curvature, bloom, flicker, and vintage terminal profiles (Apple II, IBM 3278, Futurama).',
		sourceUrl: 'https://github.com/Swordfish90/cool-retro-term',
		creatorName: 'Filippo Scognamiglio',
		creatorUrl: 'https://github.com/Swordfish90',
		submittedById: 'user_founder',
		license: 'GPL-3.0',
		tags: ['terminal', 'crt', 'retro', 'shaders'],
		platforms: ['linux', 'macos'],
		hardwareNotes: 'Uses Qt Quick shaders; runs smoothly on any modern iGPU.',
		installEasy: 'yay -S --needed cool-retro-term',
		recommendCount: 35,
		visibilityCount: 25,
		loveCount: 46,
		downloadsCount: 1680,
		hoursOld: 7
	},
	{
		id: 'proj_terminator',
		slug: 'terminator',
		name: 'Terminator',
		tagline: 'Classic Linux multi-pane terminal with synchronized broadcast typing across servers.',
		description:
			'Split one window into a grid of shells and broadcast commands to multiple SSH hosts simultaneously.',
		sourceUrl: 'https://github.com/gnome-terminator/terminator',
		creatorName: 'Terminator Contributors',
		creatorUrl: 'https://github.com/gnome-terminator',
		submittedById: 'user_kade',
		license: 'GPL-2.0',
		tags: ['terminal', 'broadcast', 'splits', 'linux'],
		platforms: ['linux', 'freebsd'],
		hardwareNotes: 'Lightweight GTK/Python wrapper around VTE.',
		installEasy: 'yay -S --needed terminator',
		recommendCount: 26,
		visibilityCount: 10,
		loveCount: 25,
		downloadsCount: 1410,
		hoursOld: 20
	},
	{
		id: 'proj_blink_shell',
		slug: 'blink-shell',
		name: 'Blink Shell',
		tagline: 'Pro-grade open-source Mosh and SSH terminal built for iPhone and iPad.',
		description:
			'Supports persistent Mosh sessions, hardware keyboards, custom themes, and zero-lag mobile SSH.',
		sourceUrl: 'https://github.com/blinksh/blink',
		homepageUrl: 'https://blink.sh',
		creatorName: 'Blink Shell',
		creatorUrl: 'https://github.com/blinksh',
		submittedById: 'user_founder',
		license: 'GPL-3.0',
		tags: ['ios', 'mosh', 'ssh', 'terminal'],
		platforms: ['ios'],
		hardwareNotes: 'iOS and iPadOS; pairs cleanly with Tailscale + tmux.',
		installManual: 'Install from the iOS App Store or build from source via Xcode.',
		recommendCount: 34,
		visibilityCount: 18,
		loveCount: 38,
		downloadsCount: 1290,
		hoursOld: 11
	},
	{
		id: 'proj_ashell',
		slug: 'a-shell',
		name: 'a-Shell',
		tagline: 'Local Unix terminal on iOS and iPadOS with Python, Lua, Vim, curl, and SSH built in.',
		description:
			'Open-source sandboxed terminal for running scripts and CLI utilities natively on iPhone/iPad without jailbreaking.',
		sourceUrl: 'https://github.com/holzschu/a-shell',
		creatorName: 'Nicolas Holzschuch',
		creatorUrl: 'https://github.com/holzschu',
		submittedById: 'user_mira',
		license: 'BSD-3-Clause',
		tags: ['ios', 'terminal', 'python', 'cli'],
		platforms: ['ios'],
		hardwareNotes: 'Runs natively on iPhone and iPad.',
		installManual: 'Free on the iOS App Store or build from GitHub.',
		recommendCount: 25,
		visibilityCount: 17,
		loveCount: 29,
		downloadsCount: 840,
		hoursOld: 13
	},

	// === Multiplexers & Session Tools ===
	{
		id: 'proj_zellij',
		slug: 'zellij',
		name: 'Zellij',
		tagline: 'Modern Rust terminal workspace and multiplexer with floating panes, layouts, and WASM plugins.',
		description:
			'Discoverable keybinding hints built into the UI, declarative KDL layouts, session resurrection, and zero cryptic tmux prefix gymnastics.',
		sourceUrl: 'https://github.com/zellij-org/zellij',
		homepageUrl: 'https://zellij.dev',
		creatorName: 'Aram Drevekenin & Zellij Contributors',
		creatorUrl: 'https://github.com/zellij-org',
		submittedById: 'user_mira',
		license: 'MIT',
		tags: ['multiplexer', 'rust', 'wasm', 'workspace'],
		platforms: ['linux', 'macos', 'freebsd'],
		hardwareNotes: 'Single Rust binary; works over SSH and inside any terminal.',
		installEasy: 'yay -S --needed zellij',
		installRecommended: 'brew install zellij',
		recommendCount: 53,
		visibilityCount: 31,
		loveCount: 61,
		downloadsCount: 2640,
		hoursOld: 3
	},
	{
		id: 'proj_gnu_screen',
		slug: 'gnu-screen',
		name: 'GNU Screen',
		tagline: 'The battle-hardened OG Unix terminal multiplexer and serial console tool.',
		description:
			'Still preinstalled on countless Linux/BSD servers and unbeatable for quick USB-to-serial UART debugging.',
		sourceUrl: 'https://git.savannah.gnu.org/cgit/screen.git',
		homepageUrl: 'https://www.gnu.org/software/screen/',
		creatorName: 'GNU Project',
		creatorUrl: 'https://www.gnu.org',
		submittedById: 'user_vex',
		license: 'GPL-3.0',
		tags: ['multiplexer', 'serial', 'unix', 'classic'],
		platforms: ['linux', 'macos', 'freebsd'],
		hardwareNotes: 'Tiny C binary; works on routers, embedded Linux, and servers.',
		installEasy: 'yay -S --needed screen',
		recommendCount: 28,
		visibilityCount: 9,
		loveCount: 27,
		downloadsCount: 2150,
		hoursOld: 22
	},
	{
		id: 'proj_byobu',
		slug: 'byobu',
		name: 'Byobu',
		tagline: 'Friendly status-bar and F-key wrapper around tmux and GNU Screen.',
		description:
			'Gives instant CPU/RAM/IP status indicators and simple F2/F3/F4 window controls without editing ~/.tmux.conf.',
		sourceUrl: 'https://github.com/dustinkirkland/byobu',
		homepageUrl: 'https://www.byobu.org',
		creatorName: 'Dustin Kirkland',
		creatorUrl: 'https://github.com/dustinkirkland',
		submittedById: 'user_kade',
		license: 'GPL-3.0',
		tags: ['tmux', 'multiplexer', 'ssh', 'status'],
		platforms: ['linux', 'macos', 'freebsd'],
		hardwareNotes: 'Tiny wrapper on top of tmux.',
		installEasy: 'yay -S --needed byobu',
		recommendCount: 21,
		visibilityCount: 11,
		loveCount: 22,
		downloadsCount: 780,
		hoursOld: 19
	},
	{
		id: 'proj_sesh',
		slug: 'sesh',
		name: 'sesh',
		tagline: 'Smart tmux session manager combining zoxide directories, git repos, and fzf switching.',
		description:
			'Jump between active tmux sessions and zoxide project folders in two keystrokes.',
		sourceUrl: 'https://github.com/joshmedeski/sesh',
		creatorName: 'Josh Medeski',
		creatorUrl: 'https://github.com/joshmedeski',
		submittedById: 'user_founder',
		license: 'MIT',
		tags: ['tmux', 'zoxide', 'fzf', 'go'],
		platforms: ['linux', 'macos'],
		hardwareNotes: 'Single Go binary; pairs with tmux + zoxide + fzf.',
		installEasy: 'yay -S --needed sesh-bin',
		recommendCount: 26,
		visibilityCount: 20,
		loveCount: 30,
		downloadsCount: 690,
		hoursOld: 6
	},
	{
		id: 'proj_mosh',
		slug: 'mosh',
		name: 'Mosh (Mobile Shell)',
		tagline: 'Roaming-proof UDP remote terminal that survives Wi-Fi handoffs, LTE drops, and laptop sleep.',
		description:
			'Predicts local keystrokes instantly on high-latency cellular links and keeps your tmux session alive across IP changes.',
		sourceUrl: 'https://github.com/mobile-shell/mosh',
		homepageUrl: 'https://mosh.org',
		creatorName: 'Keith Winstein & Mosh Team',
		creatorUrl: 'https://mosh.org',
		submittedById: 'user_founder',
		license: 'GPL-3.0',
		tags: ['ssh', 'udp', 'mobile', 'roaming'],
		platforms: ['linux', 'macos', 'freebsd', 'android', 'ios'],
		hardwareNotes: 'Pairs effortlessly with Tailscale SSH and Termius/Blink on mobile.',
		installEasy: 'yay -S --needed mosh',
		recommendCount: 49,
		visibilityCount: 24,
		loveCount: 55,
		downloadsCount: 2310,
		hoursOld: 5
	},

	// === Shells ===
	{
		id: 'proj_fish',
		slug: 'fish-shell',
		name: 'Fish Shell',
		tagline: 'Smart, user-friendly interactive shell with autosuggestions and syntax highlighting out of the box.',
		description:
			'Rewritten in Rust (Fish 4.0) with sane scripting, web-based config, and zero 200-line plugin manager boilerplate.',
		sourceUrl: 'https://github.com/fish-shell/fish-shell',
		homepageUrl: 'https://fishshell.com',
		creatorName: 'Fish Shell Contributors',
		creatorUrl: 'https://github.com/fish-shell',
		submittedById: 'user_mira',
		license: 'GPL-2.0',
		tags: ['shell', 'rust', 'autosuggestions', 'cli'],
		platforms: ['linux', 'macos', 'freebsd', 'android'],
		hardwareNotes: 'Fish 4.0 is pure Rust; fast startup everywhere.',
		installEasy: 'yay -S --needed fish',
		recommendCount: 56,
		visibilityCount: 25,
		loveCount: 64,
		downloadsCount: 3180,
		hoursOld: 4
	},
	{
		id: 'proj_zsh',
		slug: 'zsh',
		name: 'Zsh',
		tagline: 'Powerful extended Bourne shell with rich completions, globbing, and massive theme ecosystem.',
		description:
			'Default macOS shell and Linux favorite with full POSIX compatibility, Zinit/Antidote plugins, and Powerlevel10k.',
		sourceUrl: 'https://github.com/zsh-users/zsh',
		homepageUrl: 'https://www.zsh.org',
		creatorName: 'Zsh Development Group',
		creatorUrl: 'https://www.zsh.org',
		submittedById: 'user_kade',
		license: 'MIT-Modern-Variant',
		tags: ['shell', 'posix', 'completions', 'macos'],
		platforms: ['linux', 'macos', 'freebsd', 'android'],
		hardwareNotes: 'Preinstalled on macOS; available on every Linux/BSD repo.',
		installEasy: 'yay -S --needed zsh',
		recommendCount: 48,
		visibilityCount: 15,
		loveCount: 49,
		downloadsCount: 3740,
		hoursOld: 13
	},
	{
		id: 'proj_nushell',
		slug: 'nushell',
		name: 'Nushell',
		tagline: 'Modern Rust shell where every pipeline passes structured tables, JSON, and YAML instead of raw text.',
		description:
			'Stops brittle awk/sed string parsing dead by letting you filter, sort, and query files, APIs, and processes like SQL tables.',
		sourceUrl: 'https://github.com/nushell/nushell',
		homepageUrl: 'https://www.nushell.sh',
		creatorName: 'Nushell Team',
		creatorUrl: 'https://github.com/nushell',
		submittedById: 'user_vex',
		license: 'MIT',
		tags: ['shell', 'rust', 'structured-data', 'tables'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Single Rust binary; cross-platform identical scripting.',
		installEasy: 'yay -S --needed nushell',
		recommendCount: 43,
		visibilityCount: 28,
		loveCount: 51,
		downloadsCount: 1960,
		hoursOld: 5
	},
	{
		id: 'proj_bash',
		slug: 'bash',
		name: 'GNU Bash',
		tagline: 'The ubiquitous workhorse Unix shell installed on practically every Linux server on earth.',
		description:
			'Write a script once and know it will run on your laptop, Synology NAS, Oracle VM, and Docker container without installing anything.',
		sourceUrl: 'https://git.savannah.gnu.org/cgit/bash.git',
		homepageUrl: 'https://www.gnu.org/software/bash/',
		creatorName: 'GNU Project',
		creatorUrl: 'https://www.gnu.org',
		submittedById: 'user_founder',
		license: 'GPL-3.0',
		tags: ['shell', 'posix', 'linux', 'scripting'],
		platforms: ['linux', 'macos', 'freebsd', 'android'],
		hardwareNotes: 'Preinstalled everywhere; pairs cleanly with Starship + Atuin + fzf.',
		installEasy: 'yay -S --needed bash bash-completion',
		recommendCount: 51,
		visibilityCount: 13,
		loveCount: 48,
		downloadsCount: 4920,
		hoursOld: 17
	},

	// === Prompts, Recorders & Terminal Utilities ===
	{
		id: 'proj_oh_my_posh',
		slug: 'oh-my-posh',
		name: 'Oh My Posh',
		tagline: 'Fast Go prompt theme engine working across Bash, Zsh, Fish, Nushell, and PowerShell.',
		description:
			'Ships 100+ ready-to-use Nerd Font themes with Git, Kubernetes, battery, and cloud context segments.',
		sourceUrl: 'https://github.com/JanDeDobbeleer/oh-my-posh',
		homepageUrl: 'https://ohmyposh.dev',
		creatorName: 'Jan De Dobbeleer',
		creatorUrl: 'https://github.com/JanDeDobbeleer',
		submittedById: 'user_kade',
		license: 'MIT',
		tags: ['prompt', 'go', 'themes', 'shell'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Single Go binary.',
		installEasy: 'yay -S --needed oh-my-posh-bin',
		recommendCount: 34,
		visibilityCount: 15,
		loveCount: 37,
		downloadsCount: 1820,
		hoursOld: 12
	},
	{
		id: 'proj_powerlevel10k',
		slug: 'powerlevel10k',
		name: 'Powerlevel10k',
		tagline: 'Blazingly fast Zsh prompt theme with instant prompt rendering and interactive wizard.',
		description:
			'Renders rich Git and environment status in under a millisecond using a compiled gitstatus daemon.',
		sourceUrl: 'https://github.com/romkatv/powerlevel10k',
		creatorName: 'Roman Perepelitsa',
		creatorUrl: 'https://github.com/romkatv',
		submittedById: 'user_kade',
		license: 'MIT',
		tags: ['zsh', 'prompt', 'fast', 'themes'],
		platforms: ['linux', 'macos', 'freebsd'],
		hardwareNotes: 'Zsh-only; instant startup even inside giant Git monorepos.',
		installEasy: 'yay -S --needed zsh-theme-powerlevel10k-git',
		recommendCount: 41,
		visibilityCount: 14,
		loveCount: 45,
		downloadsCount: 2450,
		hoursOld: 15
	},
	{
		id: 'proj_asciinema',
		slug: 'asciinema',
		name: 'asciinema',
		tagline: 'Record and share razor-sharp terminal sessions as tiny copy-pasteable text casts.',
		description:
			'No blurry 40 MB screen recordings: captures pure ANSI streams so viewers can pause and copy commands right out of the player.',
		sourceUrl: 'https://github.com/asciinema/asciinema',
		homepageUrl: 'https://asciinema.org',
		creatorName: 'Marcin Kulik',
		creatorUrl: 'https://github.com/ku1ik',
		submittedById: 'user_founder',
		license: 'GPL-3.0',
		tags: ['recording', 'terminal', 'cli', 'demos'],
		platforms: ['linux', 'macos', 'freebsd'],
		hardwareNotes: 'Tiny Rust/Python CLI; self-hostable server also available.',
		installEasy: 'yay -S --needed asciinema',
		recommendCount: 40,
		visibilityCount: 21,
		loveCount: 44,
		downloadsCount: 1540,
		hoursOld: 8
	},
	{
		id: 'proj_vhs',
		slug: 'charm-vhs',
		name: 'VHS (by Charm)',
		tagline: 'Write declarative .tape scripts to render crisp terminal GIFs and MP4 demos automatically.',
		description:
			'Turns terminal recordings into version-controlled code using ttyd + Chromium + FFmpeg for clean READMEs and docs.',
		sourceUrl: 'https://github.com/charmbracelet/vhs',
		homepageUrl: 'https://charm.sh',
		creatorName: 'Charmbracelet',
		creatorUrl: 'https://github.com/charmbracelet',
		submittedById: 'user_mira',
		license: 'MIT',
		tags: ['gif', 'demos', 'terminal', 'go'],
		platforms: ['linux', 'macos', 'windows', 'docker'],
		hardwareNotes: 'Pairs with ttyd and FFmpeg.',
		installEasy: 'yay -S --needed vhs',
		recommendCount: 37,
		visibilityCount: 24,
		loveCount: 43,
		downloadsCount: 1210,
		hoursOld: 6
	},
	{
		id: 'proj_ttyd',
		slug: 'ttyd',
		name: 'ttyd',
		tagline: 'Tiny C command-line tool that shares any terminal or tmux session over the web via WebSockets.',
		description:
			'Zero-bloat xterm.js web terminal daemon ideal for exposing a container shell or rescue console behind Caddy + Authelia.',
		sourceUrl: 'https://github.com/tsl0922/ttyd',
		creatorName: 'Shuanglei Tao',
		creatorUrl: 'https://github.com/tsl0922',
		submittedById: 'user_kade',
		license: 'MIT',
		tags: ['web-terminal', 'websockets', 'c', 'self-hosted'],
		platforms: ['linux', 'macos', 'freebsd', 'docker'],
		hardwareNotes: 'Uses <10 MB RAM; always bind to 127.0.0.1 behind SSO/Tailscale.',
		installEasy: 'yay -S --needed ttyd',
		recommendCount: 33,
		visibilityCount: 19,
		loveCount: 35,
		downloadsCount: 1180,
		hoursOld: 9
	},
	{
		id: 'proj_chafa',
		slug: 'chafa',
		name: 'Chafa',
		tagline: 'Blazing-fast C terminal graphics tool turning images and GIFs into Sixel, Kitty, and ANSI art.',
		description:
			'Powers terminal image previews in Yazi, fzf, and fastfetch across every terminal emulator.',
		sourceUrl: 'https://github.com/hpjansson/chafa',
		homepageUrl: 'https://hpjansson.org/chafa/',
		creatorName: 'Hans Petter Jansson',
		creatorUrl: 'https://github.com/hpjansson',
		submittedById: 'user_vex',
		license: 'LGPL-3.0',
		tags: ['sixel', 'images', 'terminal', 'c'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'SIMD-accelerated C binary.',
		installEasy: 'yay -S --needed chafa',
		recommendCount: 26,
		visibilityCount: 16,
		loveCount: 30,
		downloadsCount: 890,
		hoursOld: 11
	},
	{
		id: 'proj_tealdeer',
		slug: 'tealdeer',
		name: 'tealdeer (tldr)',
		tagline: 'Ultra-fast Rust tldr client giving real CLI examples instead of 800-line man pages.',
		description:
			'Caches concise, practical command examples offline so you never Google tar or ffmpeg flags again.',
		sourceUrl: 'https://github.com/tealdeer-rs/tealdeer',
		creatorName: 'tealdeer Contributors',
		creatorUrl: 'https://github.com/tealdeer-rs',
		submittedById: 'user_founder',
		license: 'MIT',
		tags: ['tldr', 'docs', 'rust', 'cli'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Single Rust binary with offline page cache.',
		installEasy: 'yay -S --needed tealdeer',
		recommendCount: 44,
		visibilityCount: 22,
		loveCount: 49,
		downloadsCount: 1760,
		hoursOld: 7
	},
	{
		id: 'proj_zoxide',
		slug: 'zoxide',
		name: 'zoxide',
		tagline: 'Smarter Rust cd command that remembers your most-used directories and jumps in 1 word.',
		description:
			'Type `z stacks` from anywhere on disk and land straight in your project folder; integrates with fzf for interactive `zi`.',
		sourceUrl: 'https://github.com/ajeetdsouza/zoxide',
		creatorName: 'Ajeet D\'Souza',
		creatorUrl: 'https://github.com/ajeetdsouza',
		submittedById: 'user_founder',
		license: 'MIT',
		tags: ['cd', 'rust', 'shell', 'navigation'],
		platforms: ['linux', 'macos', 'windows', 'freebsd', 'android'],
		hardwareNotes: 'Single Rust binary; works in Bash, Zsh, Fish, Nushell, and PowerShell.',
		installEasy: 'yay -S --needed zoxide',
		recommendCount: 57,
		visibilityCount: 26,
		loveCount: 65,
		downloadsCount: 3120,
		hoursOld: 3
	}
];

const TERMINAL_STACKS = [
	{
		id: 'stack_rust_terminal_ws',
		slug: 'rust-terminal-shell-workspace',
		name: 'Rust-Native Terminal & Shell Workspace',
		purpose: 'Zero-Electron, 120fps Rust terminal stack with structured shell pipelines, floating panes, and instant directory jumping.',
		description:
			'Pairs WezTerm or Alacritty with Zellij, Nushell (or Fish 4), Starship, Atuin, zoxide, and Yazi.',
		tier: 'official' as const,
		substackId: 'sub_terminals',
		createdById: 'user_mira',
		installGuide: 'Install wezterm (or alacritty), zellij, nushell, starship, atuin, zoxide, and yazi natively.',
		recommendCount: 48,
		visibilityCount: 32,
		loveCount: 56,
		downloadsCount: 1940,
		usedInLabsCount: 33,
		hoursOld: 2,
		items: [
			{ projectId: 'proj_wezterm', role: 'GPU Terminal' },
			{ projectId: 'proj_zellij', role: 'Rust Multiplexer' },
			{ projectId: 'proj_nushell', role: 'Structured Shell' },
			{ projectId: 'proj_starship', role: 'Cross-Shell Prompt' },
			{ projectId: 'proj_atuin', role: 'SQLite Shell History' },
			{ projectId: 'proj_zoxide', role: 'Smart cd Navigation' },
			{ projectId: 'proj_yazi', role: 'Terminal File Manager' }
		]
	},
	{
		id: 'stack_roaming_mobile_term',
		slug: 'roaming-ssh-mobile-terminal',
		name: 'Roaming SSH & Mobile Terminal Rig',
		purpose: 'Unbreakable remote terminal sessions across phone LTE drops, Wi-Fi handoffs, and browser fallbacks.',
		description:
			'Combines Mosh + tmux + sesh over Tailscale, with Termux (Android), Blink Shell (iOS), and ttyd behind Authelia for any browser.',
		tier: 'community' as const,
		substackId: 'sub_terminals',
		createdById: 'user_founder',
		installGuide: 'Install mosh + tmux + sesh on your Linux host, connect via Tailscale from Termux or Blink Shell, and keep ttyd on loopback behind Authelia.',
		recommendCount: 43,
		visibilityCount: 27,
		loveCount: 50,
		downloadsCount: 1510,
		usedInLabsCount: 25,
		hoursOld: 3,
		items: [
			{ projectId: 'proj_mosh', role: 'Roaming UDP Shell' },
			{ projectId: 'proj_tmux', role: 'Persistent Sessions' },
			{ projectId: 'proj_sesh', role: 'Session Switcher' },
			{ projectId: 'proj_termux', role: 'Android Terminal' },
			{ projectId: 'proj_blink_shell', role: 'iOS Terminal' },
			{ projectId: 'proj_ttyd', role: 'Browser Web Terminal' },
			{ projectId: 'proj_tailscale', role: 'Zero-Port VPN Mesh' }
		]
	}
];

const TERMINAL_ALT_PAIRS = [
	{
		id: 'alacritty_ghostty',
		a: 'proj_alacritty',
		b: 'proj_ghostty',
		reasonAtoB: 'Native tabs/splits, platform UI (GTK4/SwiftUI), and ligatures out of the box',
		reasonBtoA: 'Pure minimalist Rust terminal that delegates all tabs/splits to tmux or Zellij',
		upvotes: 46
	},
	{
		id: 'wezterm_kitty',
		a: 'proj_wezterm',
		b: 'proj_kitty',
		reasonAtoB: 'Lower memory usage, blazing-fast C/Python kittens, and crisp Wayland support',
		reasonBtoA: 'Full Lua programmability, native Windows support, and built-in SSH multiplexing',
		upvotes: 43
	},
	{
		id: 'wezterm_rio',
		a: 'proj_wezterm',
		b: 'proj_rio',
		reasonAtoB: 'Simpler TOML config and WebGPU renderer focused on high-refresh-rate speed',
		reasonBtoA: 'Lua scripting, built-in multiplexer, and mature SSH domains',
		upvotes: 24
	},
	{
		id: 'iterm2_ghostty',
		a: 'proj_iterm2',
		b: 'proj_ghostty',
		reasonAtoB: 'Lighter, faster Zig/Metal core with shared cross-platform config for Linux + macOS',
		reasonBtoA: 'Decades of macOS power features (triggers, tmux -CC integration, profiles)',
		upvotes: 48
	},
	{
		id: 'zellij_tmux',
		a: 'proj_zellij',
		b: 'proj_tmux',
		reasonAtoB: 'Ubiquitous on every Linux/BSD server, tiny C footprint, and battle-tested scripting',
		reasonBtoA: 'Modern Rust UI with discoverable key hints, floating panes, and WASM plugins',
		upvotes: 54
	},
	{
		id: 'tmux_screen',
		a: 'proj_tmux',
		b: 'proj_gnu_screen',
		reasonAtoB: 'Built-in serial UART console (`screen /dev/ttyUSB0 115200`) and often preinstalled',
		reasonBtoA: 'Cleaner client-server architecture, vertical/horizontal splits, and modern plugin ecosystem',
		upvotes: 33
	},
	{
		id: 'fish_zsh',
		a: 'proj_fish',
		b: 'proj_zsh',
		reasonAtoB: 'POSIX-compatible syntax (copy-pasted Bash commands just work) and huge plugin ecosystem',
		reasonBtoA: 'Autosuggestions, syntax highlighting, and web config work out of the box with zero plugins',
		upvotes: 49
	},
	{
		id: 'nushell_bash',
		a: 'proj_nushell',
		b: 'proj_bash',
		reasonAtoB: 'Preinstalled on every server and universal compatibility with existing shell scripts',
		reasonBtoA: 'Structured tables/JSON pipelines so you never wrestle brittle awk/sed hacks again',
		upvotes: 41
	},
	{
		id: 'starship_ohmyposh',
		a: 'proj_starship',
		b: 'proj_oh_my_posh',
		reasonAtoB: '100+ prebuilt visual themes and deep PowerShell/Windows customization',
		reasonBtoA: 'Lean Rust binary with clean TOML config and minimal clutter by default',
		upvotes: 37
	},
	{
		id: 'starship_p10k',
		a: 'proj_starship',
		b: 'proj_powerlevel10k',
		reasonAtoB: 'Sub-millisecond Zsh instant prompt with an interactive setup wizard',
		reasonBtoA: 'Works identically across Bash, Zsh, Fish, Nushell, and PowerShell from one config',
		upvotes: 39
	},
	{
		id: 'asciinema_vhs',
		a: 'proj_asciinema',
		b: 'proj_vhs',
		reasonAtoB: 'Scriptable .tape files that generate reproducible GIFs and MP4s in CI',
		reasonBtoA: 'Live text-based recordings where viewers can highlight and copy commands directly',
		upvotes: 31
	},
	{
		id: 'blink_termux',
		a: 'proj_blink_shell',
		b: 'proj_termux',
		reasonAtoB: 'Full local Linux environment, package manager, and local sshd on Android',
		reasonBtoA: 'Purpose-built Mosh + SSH client for iPhone and iPad',
		upvotes: 22
	}
];

export async function seedCategoryTerminals(db: LibSQLDatabase<typeof schema>) {
	const now = new Date();
	const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000);

	for (const p of TERMINAL_PROJECTS) {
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
				substackId: 'sub_terminals',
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
	for (const s of TERMINAL_STACKS) {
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

	for (const pair of TERMINAL_ALT_PAIRS) {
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

	return {
		projects: TERMINAL_PROJECTS.length,
		stacks: TERMINAL_STACKS.length,
		stackLinks,
		altEdges: TERMINAL_ALT_PAIRS.length * 2
	};
}
