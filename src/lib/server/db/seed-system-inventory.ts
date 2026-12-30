import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import * as schema from './schema';
import { projects, userStackEntries } from './schema';

interface InventoryProject {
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
	license: string;
	tags: string[];
	platforms: string[];
	hardwareNotes: string;
	installEasy?: string;
	installRecommended?: string;
	installSecure?: string;
	installManual?: string;
	recommendCount: number;
	visibilityCount: number;
	loveCount: number;
	downloadsCount: number;
	hoursOld: number;
}

const SYSTEM_INVENTORY_PROJECTS: InventoryProject[] = [
	// === Desktop Linux, Terminals, Editors & Utilities ===
	{
		id: 'proj_hyprland',
		slug: 'hyprland',
		name: 'Hyprland',
		tagline: 'Dynamic tiling Wayland compositor with smooth animations and instant keyboard workflows.',
		description:
			'Modern C++ Wayland compositor offering dynamic tiling, rich plugin ecosystem, live config reloading, and crisp multi-monitor handling.',
		sourceUrl: 'https://github.com/hyprwm/Hyprland',
		homepageUrl: 'https://hypr.land',
		creatorName: 'hyprwm',
		creatorUrl: 'https://github.com/hyprwm',
		substackId: 'sub_linux',
		license: 'BSD-3-Clause',
		tags: ['wayland', 'tiling-wm', 'compositor', 'linux'],
		platforms: ['linux', 'freebsd'],
		hardwareNotes: 'Runs smoothly on Intel Arc, AMD, and NVIDIA GPUs with Wayland drivers.',
		installEasy: 'yay -S --needed hyprland',
		installRecommended: 'pacman -S hyprland xdg-desktop-portal-hyprland',
		recommendCount: 46,
		visibilityCount: 28,
		loveCount: 54,
		downloadsCount: 1420,
		hoursOld: 6
	},
	{
		id: 'proj_kitty',
		slug: 'kitty',
		name: 'Kitty',
		tagline: 'Fast, feature-rich, GPU-accelerated cross-platform terminal emulator.',
		description:
			'OpenGL-accelerated terminal emulator with native image protocol, ligatures, kittens extensions, and ultra-low input latency.',
		sourceUrl: 'https://github.com/kovidgoyal/kitty',
		homepageUrl: 'https://sw.kovidgoyal.net/kitty/',
		creatorName: 'Kovid Goyal',
		creatorUrl: 'https://github.com/kovidgoyal',
		substackId: 'sub_terminals',
		license: 'GPL-3.0',
		tags: ['terminal', 'gpu', 'wayland', 'macos'],
		platforms: ['linux', 'macos', 'freebsd'],
		hardwareNotes: 'Requires OpenGL 3.3+; flies on integrated Intel/AMD and Apple Silicon GPUs.',
		installEasy: 'yay -S --needed kitty',
		installRecommended: 'brew install --cask kitty',
		recommendCount: 34,
		visibilityCount: 15,
		loveCount: 38,
		downloadsCount: 980,
		hoursOld: 9
	},
	{
		id: 'proj_foot',
		slug: 'foot',
		name: 'Foot',
		tagline: 'Fast, lightweight, minimalistic Wayland-only terminal emulator with server mode.',
		description:
			'Pure C Wayland terminal emulator designed for minimal RAM usage, instant startup via foot --server, and zero bloat.',
		sourceUrl: 'https://codeberg.org/dnkl/foot',
		creatorName: 'Daniel Eklof',
		creatorUrl: 'https://codeberg.org/dnkl',
		substackId: 'sub_terminals',
		license: 'MIT',
		tags: ['terminal', 'wayland', 'lightweight', 'c'],
		platforms: ['linux', 'freebsd'],
		hardwareNotes: 'Uses under 15 MB RAM; ideal for low-RAM laptops and Wayland setups.',
		installEasy: 'yay -S --needed foot',
		recommendCount: 24,
		visibilityCount: 14,
		loveCount: 26,
		downloadsCount: 540,
		hoursOld: 14
	},
	{
		id: 'proj_micro',
		slug: 'micro',
		name: 'Micro',
		tagline: 'Modern, intuitive terminal text editor with standard Ctrl+C/V/S keybindings.',
		description:
			'Single-binary Go terminal editor with syntax highlighting, mouse support, split panes, and familiar desktop keybindings (zero Vim modal learning curve).',
		sourceUrl: 'https://github.com/zyedidia/micro',
		homepageUrl: 'https://micro-editor.github.io',
		creatorName: 'Zachary Yedidia',
		creatorUrl: 'https://github.com/zyedidia',
		substackId: 'sub_editors',
		license: 'MIT',
		tags: ['editor', 'terminal', 'go', 'no-vim'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Single static binary; runs anywhere including tiny VPSs and routers.',
		installEasy: 'yay -S --needed micro',
		installRecommended: 'curl https://getmic.ro | bash',
		recommendCount: 38,
		visibilityCount: 21,
		loveCount: 44,
		downloadsCount: 1150,
		hoursOld: 7
	},
	{
		id: 'proj_satty',
		slug: 'satty',
		name: 'Satty',
		tagline: 'Modern Wayland screenshot annotation tool written in Rust and GTK4.',
		description:
			'Fast Wayland-native screenshot annotator supporting arrows, blur, crop, freehand drawing, and direct pipe-in from grim/slurp.',
		sourceUrl: 'https://github.com/gabm/Satty',
		creatorName: 'gabm',
		creatorUrl: 'https://github.com/gabm',
		substackId: 'sub_utilities',
		license: 'MPL-2.0',
		tags: ['screenshots', 'wayland', 'gtk4', 'rust'],
		platforms: ['linux'],
		hardwareNotes: 'Wayland desktop (Hyprland, Sway, River).',
		installEasy: 'yay -S --needed satty',
		recommendCount: 22,
		visibilityCount: 17,
		loveCount: 25,
		downloadsCount: 420,
		hoursOld: 5
	},
	{
		id: 'proj_rustconn',
		slug: 'rustconn',
		name: 'RustConn',
		tagline: 'Wayland-native GTK4 connection manager for SSH, RDP, VNC, SPICE, SFTP, and Mosh.',
		description:
			'Modern Rust + GTK4/libadwaita remote connection organizer supporting grouped hosts, live status checks, key-path auth, and zero Electron overhead.',
		sourceUrl: 'https://github.com/totoshko88/RustConn',
		creatorName: 'totoshko88',
		creatorUrl: 'https://github.com/totoshko88',
		substackId: 'sub_utilities',
		license: 'GPL-3.0',
		tags: ['ssh', 'rdp', 'vnc', 'gtk4', 'rust'],
		platforms: ['linux'],
		hardwareNotes: 'Native GTK4/Wayland; tiny RAM footprint.',
		installEasy: 'yay -S --needed rustconn-bin',
		recommendCount: 19,
		visibilityCount: 23,
		loveCount: 21,
		downloadsCount: 310,
		hoursOld: 8
	},
	{
		id: 'proj_sunshine',
		slug: 'sunshine',
		name: 'Sunshine',
		tagline: 'Self-hosted low-latency game and desktop streaming server for Moonlight clients.',
		description:
			'Hardware-accelerated HEVC/AV1/H.264 desktop and game streaming host supporting NVIDIA NVENC, Intel VAAPI/QuickSync, and AMD AMF.',
		sourceUrl: 'https://github.com/LizardByte/Sunshine',
		homepageUrl: 'https://app.lizardbyte.dev/Sunshine/',
		creatorName: 'LizardByte',
		creatorUrl: 'https://github.com/LizardByte',
		substackId: 'sub_media',
		license: 'GPL-3.0',
		tags: ['streaming', 'moonlight', 'vaapi', 'remote-desktop'],
		platforms: ['linux', 'macos', 'windows', 'docker'],
		hardwareNotes: 'Supports hardware encoding on Intel Arc, NVIDIA, and AMD GPUs.',
		installEasy: 'yay -S --needed sunshine-bin',
		recommendCount: 33,
		visibilityCount: 19,
		loveCount: 39,
		downloadsCount: 890,
		hoursOld: 11
	},
	{
		id: 'proj_scrcpy',
		slug: 'scrcpy',
		name: 'scrcpy',
		tagline: 'Display and control Android devices over USB or TCP/IP with ultra-low latency.',
		description:
			'Lightweight C desktop client that mirrors Android screen and audio over ADB without installing any app on the phone.',
		sourceUrl: 'https://github.com/Genymobile/scrcpy',
		creatorName: 'Genymobile',
		creatorUrl: 'https://github.com/Genymobile',
		substackId: 'sub_utilities',
		license: 'Apache-2.0',
		tags: ['android', 'adb', 'mirroring', 'screen'],
		platforms: ['linux', 'macos', 'windows', 'android'],
		hardwareNotes: 'Runs on any desktop with ADB; works over USB, LAN, or Tailscale.',
		installEasy: 'yay -S --needed scrcpy',
		installRecommended: 'brew install scrcpy',
		recommendCount: 41,
		visibilityCount: 18,
		loveCount: 49,
		downloadsCount: 1580,
		hoursOld: 12
	},
	{
		id: 'proj_halloy',
		slug: 'halloy',
		name: 'Halloy',
		tagline: 'Clean, modern, cross-platform IRC client built in Rust.',
		description:
			'Fast native IRC client with IRCv3 support, split panes, custom themes, SASL auth, and zero Electron bloat.',
		sourceUrl: 'https://github.com/squidowl/halloy',
		homepageUrl: 'https://halloy.chat',
		creatorName: 'squidowl',
		creatorUrl: 'https://github.com/squidowl',
		substackId: 'sub_tools',
		license: 'GPL-3.0',
		tags: ['irc', 'rust', 'chat', 'desktop'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Native iced-rs GPU UI; low RAM.',
		installEasy: 'yay -S --needed halloy',
		recommendCount: 16,
		visibilityCount: 13,
		loveCount: 18,
		downloadsCount: 290,
		hoursOld: 15
	},

	// === CLI & Tiny Engines ===
	{
		id: 'proj_tmux',
		slug: 'tmux',
		name: 'tmux',
		tagline: 'Terminal multiplexer for persistent sessions, panes, and remote workflows.',
		description:
			'Detach and reattach terminal sessions seamlessly over SSH or Mosh, split panes, and script multi-window layouts.',
		sourceUrl: 'https://github.com/tmux/tmux',
		creatorName: 'Nicholas Marriott',
		creatorUrl: 'https://github.com/tmux',
		substackId: 'sub_terminals',
		license: 'ISC',
		tags: ['multiplexer', 'ssh', 'terminal', 'cli'],
		platforms: ['linux', 'macos', 'freebsd', 'android'],
		hardwareNotes: 'Tiny footprint; runs on servers, laptops, routers, and Termux.',
		installEasy: 'yay -S --needed tmux',
		recommendCount: 48,
		visibilityCount: 16,
		loveCount: 52,
		downloadsCount: 2100,
		hoursOld: 18
	},
	{
		id: 'proj_btop',
		slug: 'btop',
		name: 'btop++',
		tagline: 'Sleek terminal resource monitor for CPU, memory, disks, network, and GPUs.',
		description:
			'C++ successor to bashtop/bpytop with responsive mouse/keyboard UI, per-core graphs, process tree, and NVIDIA/AMD/Intel GPU metrics.',
		sourceUrl: 'https://github.com/aristocratos/btop',
		creatorName: 'Jakob P. Liljenberg',
		creatorUrl: 'https://github.com/aristocratos',
		substackId: 'sub_monitoring',
		license: 'Apache-2.0',
		tags: ['monitor', 'tui', 'system', 'gpu'],
		platforms: ['linux', 'macos', 'freebsd'],
		hardwareNotes: 'Supports NVIDIA, AMD, and Intel GPU monitoring on Linux.',
		installEasy: 'yay -S --needed btop',
		recommendCount: 39,
		visibilityCount: 17,
		loveCount: 43,
		downloadsCount: 1340,
		hoursOld: 16
	},
	{
		id: 'proj_atuin',
		slug: 'atuin',
		name: 'Atuin',
		tagline: 'Magical SQLite shell history with fuzzy search and optional encrypted sync.',
		description:
			'Replaces your shell history with an indexed SQLite database recording exit codes, duration, cwd, and host, with optional self-hosted E2EE sync.',
		sourceUrl: 'https://github.com/atuinsh/atuin',
		homepageUrl: 'https://atuin.sh',
		creatorName: 'Ellie Huxtable',
		creatorUrl: 'https://github.com/atuinsh',
		substackId: 'sub_tiny',
		license: 'MIT',
		tags: ['shell', 'history', 'rust', 'sqlite'],
		platforms: ['linux', 'macos', 'freebsd', 'docker'],
		hardwareNotes: 'Single Rust binary; optional self-hosted sync server.',
		installEasy: 'yay -S --needed atuin',
		recommendCount: 35,
		visibilityCount: 22,
		loveCount: 41,
		downloadsCount: 1120,
		hoursOld: 13
	},
	{
		id: 'proj_lazygit',
		slug: 'lazygit',
		name: 'lazygit',
		tagline: 'Fast terminal UI for staging, interactive rebasing, and managing Git repos.',
		description:
			'Go-based terminal UI that makes hunk staging, interactive rebase, cherry-picking, and branch diffing effortless.',
		sourceUrl: 'https://github.com/jesseduffield/lazygit',
		creatorName: 'Jesse Duffield',
		creatorUrl: 'https://github.com/jesseduffield',
		substackId: 'sub_devops',
		license: 'MIT',
		tags: ['git', 'tui', 'go', 'cli'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Single binary; runs anywhere Git runs.',
		installEasy: 'yay -S --needed lazygit',
		recommendCount: 44,
		visibilityCount: 19,
		loveCount: 51,
		downloadsCount: 1650,
		hoursOld: 17
	},
	{
		id: 'proj_lazydocker',
		slug: 'lazydocker',
		name: 'lazydocker',
		tagline: 'Simple terminal UI to inspect, restart, and tail Docker and Compose containers.',
		description:
			'Single-binary Go TUI giving instant visibility into container logs, stats, volumes, and compose services.',
		sourceUrl: 'https://github.com/jesseduffield/lazydocker',
		creatorName: 'Jesse Duffield',
		creatorUrl: 'https://github.com/jesseduffield',
		substackId: 'sub_containers',
		license: 'MIT',
		tags: ['docker', 'tui', 'containers', 'go'],
		platforms: ['linux', 'macos', 'windows'],
		hardwareNotes: 'Zero overhead when not open; ideal over SSH.',
		installEasy: 'yay -S --needed lazydocker',
		recommendCount: 37,
		visibilityCount: 18,
		loveCount: 40,
		downloadsCount: 1290,
		hoursOld: 19
	},
	{
		id: 'proj_bat',
		slug: 'bat',
		name: 'bat',
		tagline: 'A cat clone with syntax highlighting, Git diff markers, and automatic paging.',
		description:
			'Drop-in Rust replacement for cat that highlights code, shows line numbers, and integrates seamlessly with fzf and git.',
		sourceUrl: 'https://github.com/sharkdp/bat',
		creatorName: 'David Peter',
		creatorUrl: 'https://github.com/sharkdp',
		substackId: 'sub_tiny',
		license: 'MIT',
		tags: ['rust', 'cli', 'syntax', 'unix'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Single static Rust binary.',
		installEasy: 'yay -S --needed bat',
		recommendCount: 31,
		visibilityCount: 11,
		loveCount: 35,
		downloadsCount: 1410,
		hoursOld: 22
	},
	{
		id: 'proj_eza',
		slug: 'eza',
		name: 'eza',
		tagline: 'Modern, color-coded, Git-aware replacement for ls written in Rust.',
		description:
			'Actively maintained community successor to exa with tree view, Nerd Font icons, Git status columns, and fast directory listing.',
		sourceUrl: 'https://github.com/eza-community/eza',
		creatorName: 'eza-community',
		creatorUrl: 'https://github.com/eza-community',
		substackId: 'sub_tiny',
		license: 'EUPL-1.2',
		tags: ['rust', 'cli', 'ls', 'unix'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Single static Rust binary.',
		installEasy: 'yay -S --needed eza',
		recommendCount: 28,
		visibilityCount: 12,
		loveCount: 30,
		downloadsCount: 960,
		hoursOld: 23
	},
	{
		id: 'proj_fzf',
		slug: 'fzf',
		name: 'fzf',
		tagline: 'Blazing-fast general-purpose command-line fuzzy finder.',
		description:
			'Interactive Unix filter for files, command history, processes, hostnames, and git commits.',
		sourceUrl: 'https://github.com/junegunn/fzf',
		creatorName: 'Junegunn Choi',
		creatorUrl: 'https://github.com/junegunn',
		substackId: 'sub_tiny',
		license: 'MIT',
		tags: ['fuzzy', 'cli', 'go', 'search'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Single Go binary; zero dependencies.',
		installEasy: 'yay -S --needed fzf',
		recommendCount: 47,
		visibilityCount: 15,
		loveCount: 53,
		downloadsCount: 1920,
		hoursOld: 24
	},
	{
		id: 'proj_starship',
		slug: 'starship',
		name: 'Starship',
		tagline: 'Minimal, fast, customizable cross-shell prompt written in Rust.',
		description:
			'Works across Bash, Zsh, Fish, and PowerShell showing Git status, language versions, and command duration only when relevant.',
		sourceUrl: 'https://github.com/starship/starship',
		homepageUrl: 'https://starship.rs',
		creatorName: 'Starship Contributors',
		creatorUrl: 'https://github.com/starship',
		substackId: 'sub_terminals',
		license: 'ISC',
		tags: ['prompt', 'shell', 'rust', 'cli'],
		platforms: ['linux', 'macos', 'windows', 'freebsd', 'android'],
		hardwareNotes: 'Single Rust binary; runs cleanly in Termux too.',
		installEasy: 'yay -S --needed starship',
		recommendCount: 36,
		visibilityCount: 14,
		loveCount: 42,
		downloadsCount: 1480,
		hoursOld: 25
	},
	{
		id: 'proj_rbw',
		slug: 'rbw',
		name: 'rbw',
		tagline: 'Fast, unofficial Rust CLI client for Bitwarden and Vaultwarden.',
		description:
			'Background agent-backed password manager CLI that caches decrypted sessions safely via pinentry without slow Node.js startup.',
		sourceUrl: 'https://github.com/doy/rbw',
		creatorName: 'Jesse Luehrs',
		creatorUrl: 'https://github.com/doy',
		substackId: 'sub_security',
		license: 'MIT',
		tags: ['bitwarden', 'vaultwarden', 'rust', 'cli'],
		platforms: ['linux', 'macos', 'freebsd'],
		hardwareNotes: 'Instant unlock and lookup; works with self-hosted Vaultwarden.',
		installEasy: 'yay -S --needed rbw',
		recommendCount: 25,
		visibilityCount: 16,
		loveCount: 28,
		downloadsCount: 510,
		hoursOld: 20
	},
	{
		id: 'proj_aerc',
		slug: 'aerc',
		name: 'aerc',
		tagline: 'Fast, asynchronous terminal email client built for IMAP, Maildir, and notmuch.',
		description:
			'Go-based terminal mail client with split preview, Vim-optional keymaps, built-in HTML rendering, and native patch workflows.',
		sourceUrl: 'https://git.sr.ht/~rjarry/aerc',
		homepageUrl: 'https://aerc-mail.org',
		creatorName: 'Robin Jarry',
		creatorUrl: 'https://git.sr.ht/~rjarry',
		substackId: 'sub_tools',
		license: 'MIT',
		tags: ['email', 'imap', 'notmuch', 'tui'],
		platforms: ['linux', 'macos', 'freebsd'],
		hardwareNotes: 'Tiny memory footprint; pairs cleanly with mbsync and notmuch.',
		installEasy: 'yay -S --needed aerc',
		recommendCount: 18,
		visibilityCount: 13,
		loveCount: 21,
		downloadsCount: 340,
		hoursOld: 21
	},

	// === Homelab, Networking, Security, Storage & Ops ===
	{
		id: 'proj_tailscale',
		slug: 'tailscale',
		name: 'Tailscale',
		tagline: 'Zero-config WireGuard mesh VPN with MagicDNS, Tailscale SSH, and subnet routing.',
		description:
			'Connects laptops, NAS boxes, routers, cloud VMs, and phones into a private encrypted mesh without opening public router ports.',
		sourceUrl: 'https://github.com/tailscale/tailscale',
		homepageUrl: 'https://tailscale.com',
		creatorName: 'Tailscale',
		creatorUrl: 'https://github.com/tailscale',
		substackId: 'sub_networking',
		license: 'BSD-3-Clause',
		tags: ['wireguard', 'vpn', 'mesh', 'zero-trust'],
		platforms: ['linux', 'macos', 'windows', 'android', 'ios', 'docker', 'freebsd'],
		hardwareNotes: 'Runs on x86_64, ARM, OpenWrt routers, Synology NAS, and mobile devices.',
		installEasy: 'curl -fsSL https://tailscale.com/install.sh | sh',
		installRecommended: 'yay -S --needed tailscale && sudo systemctl enable --now tailscaled',
		recommendCount: 64,
		visibilityCount: 32,
		loveCount: 71,
		downloadsCount: 3400,
		hoursOld: 3
	},
	{
		id: 'proj_adguard_home',
		slug: 'adguard-home',
		name: 'AdGuard Home',
		tagline: 'Network-wide ad, tracker, and telemetry blocking DNS server with DoH/DoT.',
		description:
			'Self-hosted DNS sinkhole with per-client rules, custom rewrites, encrypted upstream DNS, and low-RAM Go binary.',
		sourceUrl: 'https://github.com/AdguardTeam/AdGuardHome',
		homepageUrl: 'https://adguard.com/adguard-home.html',
		creatorName: 'AdGuard Team',
		creatorUrl: 'https://github.com/AdguardTeam',
		substackId: 'sub_networking',
		license: 'GPL-3.0',
		tags: ['dns', 'adblock', 'privacy', 'router'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'freebsd'],
		hardwareNotes: 'Runs on OpenWrt routers, Raspberry Pi, NAS, or tiny VPS (~40 MB RAM).',
		installRecommended: `services:
  adguardhome:
    image: adguard/adguardhome:latest
    restart: unless-stopped
    ports:
      - "53:53/tcp"
      - "53:53/udp"
      - "127.0.0.1:3000:3000"
    volumes:
      - ./work:/opt/adguardhome/work
      - ./conf:/opt/adguardhome/conf`,
		recommendCount: 49,
		visibilityCount: 24,
		loveCount: 55,
		downloadsCount: 2250,
		hoursOld: 8
	},
	{
		id: 'proj_vaultwarden',
		slug: 'vaultwarden',
		name: 'Vaultwarden',
		tagline: 'Lightweight Rust Bitwarden-compatible password vault server.',
		description:
			'Unofficial open-source Bitwarden server implementation in Rust using a fraction of the RAM while supporting official Bitwarden desktop, browser, Android, and iOS clients.',
		sourceUrl: 'https://github.com/dani-garcia/vaultwarden',
		creatorName: 'Dani Garcia',
		creatorUrl: 'https://github.com/dani-garcia',
		substackId: 'sub_security',
		license: 'GPL-3.0',
		tags: ['passwords', 'bitwarden', 'rust', 'self-hosted'],
		platforms: ['linux', 'docker', 'android', 'ios', 'web'],
		hardwareNotes: 'Runs effortlessly on free-tier micro VMs (~30 MB RAM, x86_64 or arm64).',
		installRecommended: `services:
  vaultwarden:
    image: vaultwarden/server:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:8080:80"
    volumes:
      - ./vw-data:/data`,
		recommendCount: 58,
		visibilityCount: 29,
		loveCount: 66,
		downloadsCount: 2890,
		hoursOld: 4
	},
	{
		id: 'proj_crowdsec',
		slug: 'crowdsec',
		name: 'CrowdSec',
		tagline: 'Open-source collaborative intrusion detection and log behavior engine.',
		description:
			'Modern, community-powered successor to fail2ban that parses Caddy, Authelia, SSH, and kernel logs to detect and block hostile IPs.',
		sourceUrl: 'https://github.com/crowdsecurity/crowdsec',
		homepageUrl: 'https://www.crowdsec.net',
		creatorName: 'CrowdSec',
		creatorUrl: 'https://github.com/crowdsecurity',
		substackId: 'sub_security',
		license: 'MIT',
		tags: ['ids', 'security', 'logs', 'homelab'],
		platforms: ['linux', 'docker', 'freebsd', 'windows'],
		hardwareNotes: '~50 MB idle RAM in detect-only mode; runs on NAS or micro VM.',
		installRecommended: `services:
  crowdsec:
    image: crowdsecurity/crowdsec:latest
    restart: unless-stopped
    volumes:
      - ./config:/etc/crowdsec
      - ./data:/var/lib/crowdsec/data`,
		recommendCount: 32,
		visibilityCount: 21,
		loveCount: 34,
		downloadsCount: 910,
		hoursOld: 10
	},
	{
		id: 'proj_home_assistant',
		slug: 'home-assistant',
		name: 'Home Assistant',
		tagline: 'Local-first open-source smart home hub with thousands of integrations.',
		description:
			'Controls lights, thermostats, TVs, MQTT sensors, and mobile push automations completely locally with zero mandatory cloud dependency.',
		sourceUrl: 'https://github.com/home-assistant/core',
		homepageUrl: 'https://www.home-assistant.io',
		creatorName: 'Home Assistant / Open Home Foundation',
		creatorUrl: 'https://github.com/home-assistant',
		substackId: 'sub_automation',
		license: 'Apache-2.0',
		tags: ['smart-home', 'mqtt', 'iot', 'automation'],
		platforms: ['linux', 'docker', 'android', 'ios', 'web'],
		hardwareNotes: 'Runs on Raspberry Pi, mini PC, workstation, or NAS (~500 MB RAM).',
		installRecommended: `services:
  homeassistant:
    image: ghcr.io/home-assistant/home-assistant:stable
    restart: unless-stopped
    network_mode: host
    volumes:
      - ./config:/config`,
		recommendCount: 62,
		visibilityCount: 31,
		loveCount: 74,
		downloadsCount: 3600,
		hoursOld: 2
	},
	{
		id: 'proj_immich',
		slug: 'immich',
		name: 'Immich',
		tagline: 'High-performance self-hosted photo and video backup with mobile apps and AI search.',
		description:
			'Fast, polished open-source Google Photos alternative featuring automatic Android/iOS background upload, facial recognition, CLIP search, and hardware-accelerated transcoding.',
		sourceUrl: 'https://github.com/immich-app/immich',
		homepageUrl: 'https://immich.app',
		creatorName: 'Immich Team',
		creatorUrl: 'https://github.com/immich-app',
		substackId: 'sub_media',
		license: 'AGPL-3.0',
		tags: ['photos', 'backup', 'mobile', 'self-hosted'],
		platforms: ['linux', 'docker', 'android', 'ios', 'web'],
		hardwareNotes: '4+ GB RAM recommended; supports Intel QuickSync/VAAPI and NVIDIA ML.',
		installEasy: 'wget -O docker-compose.yml https://github.com/immich-app/immich/releases/latest/download/docker-compose.yml && docker compose up -d',
		recommendCount: 67,
		visibilityCount: 38,
		loveCount: 79,
		downloadsCount: 4120,
		hoursOld: 1
	},
	{
		id: 'proj_ntfy',
		slug: 'ntfy',
		name: 'ntfy',
		tagline: 'Dead-simple HTTP pub-sub push notifications to your phone or desktop via curl.',
		description:
			'Send instant push notifications from cron jobs, backup scripts, Uptime Kuma, or CrowdSec using a single HTTP POST.',
		sourceUrl: 'https://github.com/binwiederhier/ntfy',
		homepageUrl: 'https://ntfy.sh',
		creatorName: 'Philipp C. Heckel',
		creatorUrl: 'https://github.com/binwiederhier',
		substackId: 'sub_monitoring',
		license: 'Apache-2.0',
		tags: ['notifications', 'push', 'alerts', 'go'],
		platforms: ['linux', 'docker', 'android', 'ios', 'web'],
		hardwareNotes: 'Runs on a free-tier micro VM in ~20 MB RAM.',
		installRecommended: `services:
  ntfy:
    image: binwiederhier/ntfy:latest
    command: serve
    restart: unless-stopped
    ports:
      - "127.0.0.1:8080:80"`,
		recommendCount: 43,
		visibilityCount: 25,
		loveCount: 48,
		downloadsCount: 1730,
		hoursOld: 6
	},
	{
		id: 'proj_uptime_kuma',
		slug: 'uptime-kuma',
		name: 'Uptime Kuma',
		tagline: 'Clean self-hosted uptime monitoring tool with push monitors, TCP/HTTP checks, and status pages.',
		description:
			'Monitors homelab services, certificates, Docker containers, and heartbeat cron jobs with Prometheus metrics and ntfy/Discord/HA alerts.',
		sourceUrl: 'https://github.com/louislam/uptime-kuma',
		homepageUrl: 'https://uptime.kuma.pet',
		creatorName: 'Louis Lam',
		creatorUrl: 'https://github.com/louislam',
		substackId: 'sub_monitoring',
		license: 'MIT',
		tags: ['uptime', 'monitoring', 'alerts', 'self-hosted'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Runs on GCP e2-micro, OCI micro, or Raspberry Pi (~150 MB RAM).',
		installRecommended: `services:
  uptime-kuma:
    image: louislam/uptime-kuma:1
    restart: unless-stopped
    ports:
      - "127.0.0.1:3001:3001"
    volumes:
      - ./data:/app/data`,
		recommendCount: 51,
		visibilityCount: 23,
		loveCount: 57,
		downloadsCount: 2450,
		hoursOld: 7
	},
	{
		id: 'proj_grafana',
		slug: 'grafana',
		name: 'Grafana',
		tagline: 'Open-source observability platform for Prometheus metrics, logs, and homelab dashboards.',
		description:
			'Visualizes host metrics, container stats, network throughput, and uptime data across ARM and x86 nodes.',
		sourceUrl: 'https://github.com/grafana/grafana',
		homepageUrl: 'https://grafana.com',
		creatorName: 'Grafana Labs',
		creatorUrl: 'https://github.com/grafana',
		substackId: 'sub_monitoring',
		license: 'AGPL-3.0',
		tags: ['dashboards', 'metrics', 'prometheus', 'observability'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'freebsd', 'web'],
		hardwareNotes: 'Runs cleanly on x86_64 and arm64 (Oracle ARM, Pi, NAS).',
		installRecommended: `services:
  grafana:
    image: grafana/grafana-oss:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:3000:3000"`,
		recommendCount: 42,
		visibilityCount: 18,
		loveCount: 44,
		downloadsCount: 2100,
		hoursOld: 14
	},
	{
		id: 'proj_prometheus',
		slug: 'prometheus',
		name: 'Prometheus',
		tagline: 'Pull-based time-series metrics engine and alerting toolkit.',
		description:
			'Scrapes node_exporter, cAdvisor, and service metrics with PromQL queries and compact local TSDB retention.',
		sourceUrl: 'https://github.com/prometheus/prometheus',
		homepageUrl: 'https://prometheus.io',
		creatorName: 'Prometheus Authors',
		creatorUrl: 'https://github.com/prometheus',
		substackId: 'sub_monitoring',
		license: 'Apache-2.0',
		tags: ['metrics', 'tsdb', 'monitoring', 'go'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'freebsd'],
		hardwareNotes: 'Configurable storage/retention cap for low-RAM hosts.',
		installRecommended: `services:
  prometheus:
    image: prom/prometheus:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:9090:9090"`,
		recommendCount: 36,
		visibilityCount: 14,
		loveCount: 33,
		downloadsCount: 1680,
		hoursOld: 15
	},
	{
		id: 'proj_dozzle',
		slug: 'dozzle',
		name: 'Dozzle',
		tagline: 'Tiny, real-time web log viewer for Docker containers.',
		description:
			'Streams live container logs in your browser with instant search, multi-host agent support, and under 30 MB RAM usage.',
		sourceUrl: 'https://github.com/amir20/dozzle',
		homepageUrl: 'https://dozzle.dev',
		creatorName: 'Amir Raminfar',
		creatorUrl: 'https://github.com/amir20',
		substackId: 'sub_containers',
		license: 'MIT',
		tags: ['docker', 'logs', 'lightweight', 'go'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Uses ~20-64 MB RAM; pairs well with docker-socket-proxy for read-only security.',
		installRecommended: `services:
  dozzle:
    image: amir20/dozzle:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:8881:8080"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro`,
		recommendCount: 34,
		visibilityCount: 22,
		loveCount: 39,
		downloadsCount: 1090,
		hoursOld: 9
	},
	{
		id: 'proj_portainer',
		slug: 'portainer',
		name: 'Portainer CE',
		tagline: 'Web UI for inspecting and managing Docker containers, stacks, and volumes.',
		description:
			'Clean graphical container management interface for homelabs, NAS boxes, and remote Docker agents.',
		sourceUrl: 'https://github.com/portainer/portainer',
		homepageUrl: 'https://www.portainer.io',
		creatorName: 'Portainer',
		creatorUrl: 'https://github.com/portainer',
		substackId: 'sub_containers',
		license: 'Zlib',
		tags: ['docker', 'containers', 'gui', 'homelab'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Runs on x86_64 and arm64; ~80 MB RAM.',
		installRecommended: `services:
  portainer:
    image: portainer/portainer-ce:lts
    restart: unless-stopped
    ports:
      - "127.0.0.1:9443:9443"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
      - ./data:/data`,
		recommendCount: 35,
		visibilityCount: 15,
		loveCount: 32,
		downloadsCount: 1890,
		hoursOld: 21
	},
	{
		id: 'proj_syncthing',
		slug: 'syncthing',
		name: 'Syncthing',
		tagline: 'Continuous, decentralized, encrypted peer-to-peer file synchronization.',
		description:
			'Syncs notes, Obsidian vaults, and homelab configs directly between laptops, NAS, and Android phones with zero cloud middleman.',
		sourceUrl: 'https://github.com/syncthing/syncthing',
		homepageUrl: 'https://syncthing.net',
		creatorName: 'Syncthing Contributors',
		creatorUrl: 'https://github.com/syncthing',
		substackId: 'sub_storage',
		license: 'MPL-2.0',
		tags: ['sync', 'p2p', 'encrypted', 'self-hosted'],
		platforms: ['linux', 'macos', 'windows', 'android', 'docker', 'freebsd'],
		hardwareNotes: 'Runs on laptops, NAS, Android (Syncthing-Fork), and FreeBSD.',
		installEasy: 'yay -S --needed syncthing',
		recommendCount: 53,
		visibilityCount: 24,
		loveCount: 61,
		downloadsCount: 2310,
		hoursOld: 5
	},
	{
		id: 'proj_restic',
		slug: 'restic',
		name: 'Restic',
		tagline: 'Fast, secure, deduplicated encrypted backup CLI for local, SFTP, and S3 targets.',
		description:
			'Single-binary Go backup engine with content-defined chunking, snapshot verification, and strong encryption.',
		sourceUrl: 'https://github.com/restic/restic',
		homepageUrl: 'https://restic.net',
		creatorName: 'Alexander Neumann',
		creatorUrl: 'https://github.com/restic',
		substackId: 'sub_storage',
		license: 'BSD-2-Clause',
		tags: ['backups', 'encrypted', 'dedupe', 'go'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Runs cleanly via systemd timers or cron on any host.',
		installEasy: 'yay -S --needed restic',
		recommendCount: 45,
		visibilityCount: 20,
		loveCount: 49,
		downloadsCount: 1620,
		hoursOld: 13
	},
	{
		id: 'proj_backrest',
		slug: 'backrest',
		name: 'Backrest',
		tagline: 'Clean self-hosted web UI and scheduler built on top of Restic.',
		description:
			'Browse Restic snapshots, restore individual files, and schedule automated encrypted backups from a lightweight web interface.',
		sourceUrl: 'https://github.com/garethgeorge/backrest',
		creatorName: 'Gareth George',
		creatorUrl: 'https://github.com/garethgeorge',
		substackId: 'sub_storage',
		license: 'GPL-3.0',
		tags: ['restic', 'backups', 'web-ui', 'homelab'],
		platforms: ['linux', 'macos', 'windows', 'docker'],
		hardwareNotes: 'Runs in ~64-128 MB RAM; great on Synology NAS or mini PC.',
		installRecommended: `services:
  backrest:
    image: garethgeorge/backrest:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:9898:9898"`,
		recommendCount: 27,
		visibilityCount: 21,
		loveCount: 31,
		downloadsCount: 640,
		hoursOld: 11
	},
	{
		id: 'proj_rclone',
		slug: 'rclone',
		name: 'rclone',
		tagline: 'The Swiss-army knife for syncing, encrypting, and mounting cloud, SFTP, and WebDAV storage.',
		description:
			'Supports 70+ storage backends with FUSE mounts, crypt overlays, bandwidth limits, and resumable transfers.',
		sourceUrl: 'https://github.com/rclone/rclone',
		homepageUrl: 'https://rclone.org',
		creatorName: 'Nick Craig-Wood',
		creatorUrl: 'https://github.com/rclone',
		substackId: 'sub_storage',
		license: 'MIT',
		tags: ['storage', 'mount', 'sftp', 'sync'],
		platforms: ['linux', 'macos', 'windows', 'freebsd', 'android'],
		hardwareNotes: 'Single Go binary; FUSE mounts work cleanly across LAN and Tailscale.',
		installEasy: 'yay -S --needed rclone',
		recommendCount: 44,
		visibilityCount: 16,
		loveCount: 46,
		downloadsCount: 1840,
		hoursOld: 16
	},
	{
		id: 'proj_forgejo',
		slug: 'forgejo',
		name: 'Forgejo',
		tagline: 'Lightweight, community-governed self-hosted Git forge (soft fork of Gitea).',
		description:
			'Full Git hosting, issues, pull requests, package registry, and Actions CI/CD in a single low-RAM Go binary.',
		sourceUrl: 'https://codeberg.org/forgejo/forgejo',
		homepageUrl: 'https://forgejo.org',
		creatorName: 'Forgejo Contributors',
		creatorUrl: 'https://codeberg.org/forgejo',
		substackId: 'sub_devops',
		license: 'GPL-3.0',
		tags: ['git', 'forge', 'ci-cd', 'self-hosted'],
		platforms: ['linux', 'docker', 'freebsd', 'web'],
		hardwareNotes: 'Runs smoothly on ARM64 and x86_64 (~150 MB RAM).',
		installRecommended: `services:
  forgejo:
    image: codeberg.org/forgejo/forgejo:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:3030:3000"`,
		recommendCount: 41,
		visibilityCount: 24,
		loveCount: 47,
		downloadsCount: 1320,
		hoursOld: 9
	},
	{
		id: 'proj_guacamole',
		slug: 'apache-guacamole',
		name: 'Apache Guacamole',
		tagline: 'Clientless HTML5 remote desktop gateway for SSH, VNC, and RDP in any browser.',
		description:
			'Access VMs, Linux desktops, and remote servers securely from any browser with zero client plugins.',
		sourceUrl: 'https://github.com/apache/guacamole-client',
		homepageUrl: 'https://guacamole.apache.org',
		creatorName: 'Apache Software Foundation',
		creatorUrl: 'https://github.com/apache',
		substackId: 'sub_networking',
		license: 'Apache-2.0',
		tags: ['rdp', 'vnc', 'ssh', 'remote-desktop'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Docker Compose with guacd + Postgres; works on x86_64 and arm64.',
		installManual: 'Deploy guacamole/guacd + guacamole/guacamole + postgres:16 behind Caddy + Authelia.',
		recommendCount: 29,
		visibilityCount: 15,
		loveCount: 30,
		downloadsCount: 870,
		hoursOld: 18
	},
	{
		id: 'proj_server_box',
		slug: 'server-box',
		name: 'Server Box',
		tagline: 'Open-source Flutter app for Linux server monitoring, SSH terminal, SFTP, and Docker control.',
		description:
			'Cross-platform mobile and desktop server toolbox with live CPU/RAM/disk widgets, SSH terminal, and encrypted WebDAV sync.',
		sourceUrl: 'https://github.com/lollipopkit/flutter_server_box',
		creatorName: 'lollipopkit',
		creatorUrl: 'https://github.com/lollipopkit',
		substackId: 'sub_monitoring',
		license: 'GPL-3.0',
		tags: ['ssh', 'mobile', 'android', 'ios', 'docker'],
		platforms: ['android', 'ios', 'linux', 'macos', 'windows'],
		hardwareNotes: 'Native mobile + desktop app; available on F-Droid, App Store, and AUR.',
		installEasy: 'yay -S --needed server-box-bin',
		recommendCount: 26,
		visibilityCount: 20,
		loveCount: 31,
		downloadsCount: 720,
		hoursOld: 10
	},
	{
		id: 'proj_gitleaks',
		slug: 'gitleaks',
		name: 'Gitleaks',
		tagline: 'Fast secret scanner for detecting hardcoded API keys and tokens in Git repos.',
		description:
			'Scans working directories and full Git commit history before pushing to prevent accidental credential leaks.',
		sourceUrl: 'https://github.com/gitleaks/gitleaks',
		homepageUrl: 'https://gitleaks.io',
		creatorName: 'Zachary Rice',
		creatorUrl: 'https://github.com/gitleaks',
		substackId: 'sub_security',
		license: 'MIT',
		tags: ['security', 'secrets', 'git', 'go'],
		platforms: ['linux', 'macos', 'windows', 'docker'],
		hardwareNotes: 'Single Go binary; ideal for pre-commit hooks and automated backup checks.',
		installEasy: 'yay -S --needed gitleaks',
		recommendCount: 30,
		visibilityCount: 16,
		loveCount: 29,
		downloadsCount: 840,
		hoursOld: 17
	},
	{
		id: 'proj_podman',
		slug: 'podman',
		name: 'Podman',
		tagline: 'Daemonless, rootless OCI container engine compatible with Docker CLI and Compose.',
		description:
			'Runs containers without a privileged root daemon, integrates natively with systemd quadlets, and supports Dockerfiles.',
		sourceUrl: 'https://github.com/containers/podman',
		homepageUrl: 'https://podman.io',
		creatorName: 'Containers Org',
		creatorUrl: 'https://github.com/containers',
		substackId: 'sub_containers',
		license: 'Apache-2.0',
		tags: ['containers', 'rootless', 'oci', 'systemd'],
		platforms: ['linux', 'macos', 'windows'],
		hardwareNotes: 'Native rootless on Linux; lightweight VM on macOS/Windows.',
		installEasy: 'yay -S --needed podman',
		recommendCount: 37,
		visibilityCount: 17,
		loveCount: 35,
		downloadsCount: 1380,
		hoursOld: 20
	},

	// === Media, Knowledge, Productivity & AI ===
	{
		id: 'proj_jellyfin',
		slug: 'jellyfin',
		name: 'Jellyfin',
		tagline: '100% free, open-source media server with zero telemetry or subscription paywalls.',
		description:
			'Streams movies, TV shows, live TV, and music with Intel VAAPI/QuickSync and NVIDIA hardware transcoding across TVs, browsers, and phones.',
		sourceUrl: 'https://github.com/jellyfin/jellyfin',
		homepageUrl: 'https://jellyfin.org',
		creatorName: 'Jellyfin Contributors',
		creatorUrl: 'https://github.com/jellyfin',
		substackId: 'sub_media',
		license: 'GPL-2.0',
		tags: ['media', 'streaming', 'vaapi', 'self-hosted'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'android', 'ios', 'web'],
		hardwareNotes: 'Hardware transcoding via Intel QuickSync/VAAPI (/dev/dri) or NVIDIA.',
		installRecommended: `services:
  jellyfin:
    image: jellyfin/jellyfin:latest
    restart: unless-stopped
    ports:
      - "8096:8096"
    devices:
      - /dev/dri:/dev/dri`,
		recommendCount: 61,
		visibilityCount: 27,
		loveCount: 70,
		downloadsCount: 3850,
		hoursOld: 4
	},
	{
		id: 'proj_audiobookshelf',
		slug: 'audiobookshelf',
		name: 'Audiobookshelf',
		tagline: 'Self-hosted audiobook and podcast server with native Android and iOS apps.',
		description:
			'Tracks listening progress across devices, fetches metadata, supports OIDC login, and works offline on mobile.',
		sourceUrl: 'https://github.com/advplyr/audiobookshelf',
		homepageUrl: 'https://www.audiobookshelf.org',
		creatorName: 'advplyr',
		creatorUrl: 'https://github.com/advplyr',
		substackId: 'sub_media',
		license: 'GPL-3.0',
		tags: ['audiobooks', 'podcasts', 'mobile', 'self-hosted'],
		platforms: ['linux', 'docker', 'android', 'ios', 'web'],
		hardwareNotes: 'Light on RAM (~120 MB); runs great on Synology NAS or Pi.',
		installRecommended: `services:
  audiobookshelf:
    image: ghcr.io/advplyr/audiobookshelf:latest
    restart: unless-stopped
    ports:
      - "13378:80"`,
		recommendCount: 47,
		visibilityCount: 26,
		loveCount: 56,
		downloadsCount: 1940,
		hoursOld: 6
	},
	{
		id: 'proj_navidrome',
		slug: 'navidrome',
		name: 'Navidrome',
		tagline: 'Fast, lightweight self-hosted music server compatible with all Subsonic apps.',
		description:
			'Single-binary Go music streamer with instant library scanning, transcoding, and compatibility with Feishin, Symfonium, and Amperfy.',
		sourceUrl: 'https://github.com/navidrome/navidrome',
		homepageUrl: 'https://www.navidrome.org',
		creatorName: 'Deluan Quintao',
		creatorUrl: 'https://github.com/navidrome',
		substackId: 'sub_media',
		license: 'GPL-3.0',
		tags: ['music', 'subsonic', 'go', 'self-hosted'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'freebsd', 'web'],
		hardwareNotes: 'Uses ~40 MB RAM even with large FLAC libraries.',
		installRecommended: `services:
  navidrome:
    image: deluan/navidrome:latest
    restart: unless-stopped
    ports:
      - "4533:4533"`,
		recommendCount: 44,
		visibilityCount: 21,
		loveCount: 52,
		downloadsCount: 1710,
		hoursOld: 10
	},
	{
		id: 'proj_kavita',
		slug: 'kavita',
		name: 'Kavita',
		tagline: 'Fast, cross-platform self-hosted reading server for ebooks, manga, and comics.',
		description:
			'Supports EPUB, PDF, CBZ/CBR with built-in web reader, OPDS sync, and per-user reading progress.',
		sourceUrl: 'https://github.com/Kareadita/Kavita',
		homepageUrl: 'https://www.kavitareader.com',
		creatorName: 'Kareadita',
		creatorUrl: 'https://github.com/Kareadita',
		substackId: 'sub_media',
		license: 'GPL-3.0',
		tags: ['ebooks', 'comics', 'reader', 'self-hosted'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'web'],
		hardwareNotes: 'Runs cleanly on NAS or small Docker host.',
		installRecommended: `services:
  kavita:
    image: jvmilazz0/kavita:latest
    restart: unless-stopped
    ports:
      - "5000:5000"`,
		recommendCount: 28,
		visibilityCount: 14,
		loveCount: 31,
		downloadsCount: 820,
		hoursOld: 19
	},
	{
		id: 'proj_kodi',
		slug: 'kodi',
		name: 'Kodi',
		tagline: 'Open-source 10-foot home theater media center for TVs, Shield, and desktops.',
		description:
			'Hardware-accelerated media player supporting Jellyfin plugins, local NAS shares, custom skins, and remote control.',
		sourceUrl: 'https://github.com/xbmc/xbmc',
		homepageUrl: 'https://kodi.tv',
		creatorName: 'XBMC Foundation',
		creatorUrl: 'https://github.com/xbmc',
		substackId: 'sub_media',
		license: 'GPL-2.0',
		tags: ['htpc', 'media-player', 'android-tv', 'shield'],
		platforms: ['linux', 'macos', 'windows', 'android', 'ios'],
		hardwareNotes: 'Runs on NVIDIA Shield, Linux HTPCs, Raspberry Pi, and macOS.',
		installEasy: 'yay -S --needed kodi',
		recommendCount: 33,
		visibilityCount: 13,
		loveCount: 36,
		downloadsCount: 1520,
		hoursOld: 22
	},
	{
		id: 'proj_prowlarr',
		slug: 'prowlarr',
		name: 'Prowlarr',
		tagline: 'Unified Usenet and BitTorrent indexer manager for the *arr ecosystem.',
		description:
			'Manages indexers in one place and syncs them automatically to Radarr, Sonarr, Lidarr, and download clients.',
		sourceUrl: 'https://github.com/Prowlarr/Prowlarr',
		homepageUrl: 'https://prowlarr.com',
		creatorName: 'Prowlarr Team',
		creatorUrl: 'https://github.com/Prowlarr',
		substackId: 'sub_media',
		license: 'GPL-3.0',
		tags: ['arr', 'indexers', 'usenet', 'torrents'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'freebsd', 'web'],
		hardwareNotes: 'Low RAM (~150-384 MB); runs easily on NAS or ARM VM.',
		installRecommended: `services:
  prowlarr:
    image: lscr.io/linuxserver/prowlarr:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:9696:9696"`,
		recommendCount: 39,
		visibilityCount: 18,
		loveCount: 41,
		downloadsCount: 1640,
		hoursOld: 14
	},
	{
		id: 'proj_qbittorrent',
		slug: 'qbittorrent',
		name: 'qBittorrent',
		tagline: 'Clean, open-source BitTorrent client with full WebUI and I2P support.',
		description:
			'Ad-free C++ torrent client with category rules, RSS auto-downloader, and headless qBittorrent-nox mode for servers.',
		sourceUrl: 'https://github.com/qbittorrent/qBittorrent',
		homepageUrl: 'https://www.qbittorrent.org',
		creatorName: 'qBittorrent Project',
		creatorUrl: 'https://github.com/qbittorrent',
		substackId: 'sub_utilities',
		license: 'GPL-2.0',
		tags: ['torrents', 'webui', 'i2p', 'downloads'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'freebsd', 'web'],
		hardwareNotes: 'Runs headless on NAS or desktop with low CPU overhead.',
		installEasy: 'yay -S --needed qbittorrent',
		recommendCount: 45,
		visibilityCount: 16,
		loveCount: 48,
		downloadsCount: 2300,
		hoursOld: 18
	},
	{
		id: 'proj_sabnzbd',
		slug: 'sabnzbd',
		name: 'SABnzbd',
		tagline: 'Open-source automated Usenet binary downloader with clean web interface.',
		description:
			'Handles SSL Usenet connections, PAR2 verification, unpacking, and seamless integration with Prowlarr and *arr apps.',
		sourceUrl: 'https://github.com/sabnzbd/sabnzbd',
		homepageUrl: 'https://sabnzbd.org',
		creatorName: 'SABnzbd Team',
		creatorUrl: 'https://github.com/sabnzbd',
		substackId: 'sub_utilities',
		license: 'GPL-2.0',
		tags: ['usenet', 'downloads', 'arr', 'self-hosted'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'freebsd', 'web'],
		hardwareNotes: 'Runs comfortably in 384 MB RAM on Synology NAS.',
		installRecommended: `services:
  sabnzbd:
    image: lscr.io/linuxserver/sabnzbd:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:8085:8080"`,
		recommendCount: 31,
		visibilityCount: 12,
		loveCount: 33,
		downloadsCount: 1180,
		hoursOld: 21
	},
	{
		id: 'proj_obsidian',
		slug: 'obsidian',
		name: 'Obsidian',
		tagline: 'Local-first Markdown knowledge base with graph view, backlinks, and community plugins.',
		description:
			'Stores all notes as plain Markdown files on your disk, syncing effortlessly across desktop and mobile via Syncthing or CouchDB LiveSync.',
		sourceUrl: 'https://obsidian.md',
		homepageUrl: 'https://obsidian.md',
		creatorName: 'Obsidian',
		creatorUrl: 'https://obsidian.md',
		substackId: 'sub_knowledge',
		license: 'Proprietary (Free Personal)',
		tags: ['markdown', 'notes', 'pkm', 'local-first'],
		platforms: ['linux', 'macos', 'windows', 'android', 'ios'],
		hardwareNotes: 'Cross-platform desktop and mobile; works offline forever.',
		installEasy: 'yay -S --needed obsidian',
		recommendCount: 57,
		visibilityCount: 25,
		loveCount: 68,
		downloadsCount: 3450,
		hoursOld: 5
	},
	{
		id: 'proj_paperless_ngx',
		slug: 'paperless-ngx',
		name: 'Paperless-ngx',
		tagline: 'Self-hosted document archive with automatic OCR, tagging, and full-text search.',
		description:
			'Turns scanned bills, receipts, and PDFs into a searchable, tagged digital cabinet with email-to-consume workflows.',
		sourceUrl: 'https://github.com/paperless-ngx/paperless-ngx',
		homepageUrl: 'https://docs.paperless-ngx.com',
		creatorName: 'Paperless-ngx Community',
		creatorUrl: 'https://github.com/paperless-ngx',
		substackId: 'sub_knowledge',
		license: 'GPL-3.0',
		tags: ['ocr', 'documents', 'pdf', 'self-hosted'],
		platforms: ['linux', 'docker', 'web', 'android', 'ios'],
		hardwareNotes: 'Runs great on ARM64 (Oracle ARM) or x86_64 with Postgres + Redis.',
		installRecommended: `services:
  webserver:
    image: ghcr.io/paperless-ngx/paperless-ngx:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:8000:8000"`,
		recommendCount: 54,
		visibilityCount: 28,
		loveCount: 63,
		downloadsCount: 2540,
		hoursOld: 6
	},
	{
		id: 'proj_linkding',
		slug: 'linkding',
		name: 'Linkding',
		tagline: 'Fast, minimal, self-hosted bookmark manager with tags and archive snapshots.',
		description:
			'Clean Django + SQLite bookmark hub with browser extension, mobile apps (LinkBuddy), and OIDC login support.',
		sourceUrl: 'https://github.com/sissbruecker/linkding',
		homepageUrl: 'https://linkding.link',
		creatorName: 'Sascha Issbruecker',
		creatorUrl: 'https://github.com/sissbruecker',
		substackId: 'sub_knowledge',
		license: 'MIT',
		tags: ['bookmarks', 'self-hosted', 'sqlite', 'minimal'],
		platforms: ['linux', 'docker', 'web', 'android', 'ios'],
		hardwareNotes: 'Ultra-light (~50 MB RAM) on x86_64 or arm64.',
		installRecommended: `services:
  linkding:
    image: sissbruecker/linkding:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:9090:9090"`,
		recommendCount: 36,
		visibilityCount: 19,
		loveCount: 42,
		downloadsCount: 1210,
		hoursOld: 11
	},
	{
		id: 'proj_freshrss',
		slug: 'freshrss',
		name: 'FreshRSS',
		tagline: 'Lightweight, fast self-hosted RSS and Atom feed aggregator.',
		description:
			'Handles thousands of feeds effortlessly with Fever/Google Reader API compatibility for mobile readers.',
		sourceUrl: 'https://github.com/FreshRSS/FreshRSS',
		homepageUrl: 'https://freshrss.org',
		creatorName: 'FreshRSS Community',
		creatorUrl: 'https://github.com/FreshRSS',
		substackId: 'sub_knowledge',
		license: 'AGPL-3.0',
		tags: ['rss', 'news', 'feeds', 'self-hosted'],
		platforms: ['linux', 'docker', 'web', 'android', 'ios'],
		hardwareNotes: 'Runs on tiny VMs or Raspberry Pi (~60 MB RAM).',
		installRecommended: `services:
  freshrss:
    image: lscr.io/linuxserver/freshrss:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:8087:80"`,
		recommendCount: 33,
		visibilityCount: 16,
		loveCount: 38,
		downloadsCount: 1140,
		hoursOld: 15
	},
	{
		id: 'proj_mealie',
		slug: 'mealie',
		name: 'Mealie',
		tagline: 'Self-hosted recipe manager, meal planner, and grocery list app.',
		description:
			'Imports recipes from URLs cleanly without ad clutter, organizes meal plans, and supports OIDC authentication.',
		sourceUrl: 'https://github.com/mealie-recipes/mealie',
		homepageUrl: 'https://mealie.io',
		creatorName: 'Mealie Team',
		creatorUrl: 'https://github.com/mealie-recipes',
		substackId: 'sub_knowledge',
		license: 'AGPL-3.0',
		tags: ['recipes', 'self-hosted', 'home', 'pwa'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Runs on x86_64 and arm64 Docker hosts.',
		installRecommended: `services:
  mealie:
    image: ghcr.io/mealie-recipes/mealie:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:9925:9000"`,
		recommendCount: 37,
		visibilityCount: 18,
		loveCount: 44,
		downloadsCount: 1310,
		hoursOld: 13
	},
	{
		id: 'proj_wallos',
		slug: 'wallos',
		name: 'Wallos',
		tagline: 'Clean, open-source self-hosted personal subscription and recurring bill tracker.',
		description:
			'Tracks monthly/annual subscriptions, renewal alerts, and multi-currency spending without connecting bank accounts.',
		sourceUrl: 'https://github.com/ellite/Wallos',
		homepageUrl: 'https://wallosapp.com',
		creatorName: 'Henrique Dias',
		creatorUrl: 'https://github.com/ellite',
		substackId: 'sub_tools',
		license: 'GPL-3.0',
		tags: ['finance', 'subscriptions', 'self-hosted', 'sqlite'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Tiny footprint (~40 MB RAM) on ARM64 or x86_64.',
		installRecommended: `services:
  wallos:
    image: bellamy/wallos:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:8283:80"`,
		recommendCount: 29,
		visibilityCount: 21,
		loveCount: 34,
		downloadsCount: 890,
		hoursOld: 12
	},
	{
		id: 'proj_stirling_pdf',
		slug: 'stirling-pdf',
		name: 'Stirling PDF',
		tagline: 'Locally hosted all-in-one PDF swiss-army knife (merge, split, OCR, sign, convert).',
		description:
			'Perform every PDF operation privately on your own hardware without uploading sensitive documents to third-party sites.',
		sourceUrl: 'https://github.com/Stirling-Tools/Stirling-PDF',
		homepageUrl: 'https://stirlingpdf.com',
		creatorName: 'Stirling Tools',
		creatorUrl: 'https://github.com/Stirling-Tools',
		substackId: 'sub_utilities',
		license: 'MIT',
		tags: ['pdf', 'ocr', 'privacy', 'self-hosted'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Runs on x86_64 and arm64 Docker hosts.',
		installRecommended: `services:
  stirling-pdf:
    image: docker.stirlingpdf.com/stirlingtools/stirling-pdf:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:8080:8080"`,
		recommendCount: 46,
		visibilityCount: 23,
		loveCount: 51,
		downloadsCount: 1980,
		hoursOld: 8
	},
	{
		id: 'proj_it_tools',
		slug: 'it-tools',
		name: 'IT-Tools',
		tagline: 'Collection of 80+ handy self-hosted developer and sysadmin utilities in one static web app.',
		description:
			'Instant offline-friendly tools for JWT decoding, cron parsing, CIDR subnets, regex testing, hashing, and base64/JSON formatting.',
		sourceUrl: 'https://github.com/CorentinTh/it-tools',
		homepageUrl: 'https://it-tools.tech',
		creatorName: 'Corentin Thomasset',
		creatorUrl: 'https://github.com/CorentinTh',
		substackId: 'sub_utilities',
		license: 'GPL-3.0',
		tags: ['devtools', 'utilities', 'self-hosted', 'lightweight'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Static nginx container using ~16-32 MB RAM.',
		installRecommended: `services:
  it-tools:
    image: corentinth/it-tools:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:8882:80"`,
		recommendCount: 40,
		visibilityCount: 22,
		loveCount: 46,
		downloadsCount: 1540,
		hoursOld: 10
	},
	{
		id: 'proj_shlink',
		slug: 'shlink',
		name: 'Shlink',
		tagline: 'Self-hosted URL shortener with custom domains, QR codes, and visit analytics.',
		description:
			'Clean API-first short link engine paired with shlink-web-client for managing short links across your homelab or custom domains.',
		sourceUrl: 'https://github.com/shlinkio/shlink',
		homepageUrl: 'https://shlink.io',
		creatorName: 'Alejandro Celaya',
		creatorUrl: 'https://github.com/shlinkio',
		substackId: 'sub_tools',
		license: 'MIT',
		tags: ['url-shortener', 'api', 'self-hosted', 'qr'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Runs cleanly on ARM64 and x86_64 Docker hosts.',
		installRecommended: `services:
  shlink:
    image: shlinkio/shlink:stable
    restart: unless-stopped
    ports:
      - "127.0.0.1:8093:8080"`,
		recommendCount: 23,
		visibilityCount: 14,
		loveCount: 24,
		downloadsCount: 590,
		hoursOld: 16
	},
	{
		id: 'proj_actual_budget',
		slug: 'actual-budget',
		name: 'Actual Budget',
		tagline: 'Local-first, privacy-respecting open-source envelope budgeting app.',
		description:
			'Super-fast zero-based budgeting with end-to-end encrypted sync, rules, and reports without monthly subscriptions.',
		sourceUrl: 'https://github.com/actualbudget/actual',
		homepageUrl: 'https://actualbudget.org',
		creatorName: 'Actual Budget Community',
		creatorUrl: 'https://github.com/actualbudget',
		substackId: 'sub_tools',
		license: 'MIT',
		tags: ['budget', 'finance', 'local-first', 'self-hosted'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'web'],
		hardwareNotes: 'Tiny Node sync server (~50 MB RAM); runs on NAS or micro VM.',
		installRecommended: `services:
  actual:
    image: docker.io/actualbudget/actual-server:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:5006:5006"`,
		recommendCount: 43,
		visibilityCount: 21,
		loveCount: 50,
		downloadsCount: 1490,
		hoursOld: 12
	},
	{
		id: 'proj_n8n',
		slug: 'n8n',
		name: 'n8n',
		tagline: 'Self-hosted workflow automation engine connecting webhooks, APIs, and AI agents.',
		description:
			'Visual node-based automation platform with 400+ integrations, JavaScript/Python code nodes, and native AI agent workflows.',
		sourceUrl: 'https://github.com/n8n-io/n8n',
		homepageUrl: 'https://n8n.io',
		creatorName: 'n8n',
		creatorUrl: 'https://github.com/n8n-io',
		substackId: 'sub_automation',
		license: 'Sustainable Use License',
		tags: ['automation', 'workflows', 'ai-agents', 'webhooks'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Runs cleanly on ARM64 (Oracle ARM) or x86_64 with ~300 MB RAM.',
		installRecommended: `services:
  n8n:
    image: docker.n8n.io/n8nio/n8n:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:5678:5678"`,
		recommendCount: 52,
		visibilityCount: 29,
		loveCount: 58,
		downloadsCount: 2680,
		hoursOld: 4
	},
	{
		id: 'proj_changedetection',
		slug: 'changedetection',
		name: 'changedetection.io',
		tagline: 'Self-hosted website change monitoring, price drops, and restock alerts.',
		description:
			'Watches web pages, JSON APIs, and release feeds for visual or text diffs and fires instant notifications via ntfy or webhooks.',
		sourceUrl: 'https://github.com/dgtlmoon/changedetection.io',
		homepageUrl: 'https://changedetection.io',
		creatorName: 'dgtlmoon',
		creatorUrl: 'https://github.com/dgtlmoon',
		substackId: 'sub_monitoring',
		license: 'Apache-2.0',
		tags: ['monitoring', 'alerts', 'web-diff', 'self-hosted'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Light Python server on ARM64 or x86_64; optional Playwright sidecar.',
		installRecommended: `services:
  changedetection:
    image: ghcr.io/dgtlmoon/changedetection.io:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:5055:5000"`,
		recommendCount: 34,
		visibilityCount: 19,
		loveCount: 37,
		downloadsCount: 1120,
		hoursOld: 13
	},
	{
		id: 'proj_ollama',
		slug: 'ollama',
		name: 'Ollama',
		tagline: 'Run open-weights LLMs locally with a single command and OpenAI-compatible API.',
		description:
			'Packages llama.cpp with dead-simple model pulling, GPU offloading (NVIDIA CUDA, AMD ROCm, Intel Vulkan, Apple Metal), and a local REST API.',
		sourceUrl: 'https://github.com/ollama/ollama',
		homepageUrl: 'https://ollama.com',
		creatorName: 'Ollama',
		creatorUrl: 'https://github.com/ollama',
		substackId: 'sub_local_inference',
		license: 'MIT',
		tags: ['local-ai', 'llm', 'inference', 'vulkan'],
		platforms: ['linux', 'macos', 'windows', 'docker'],
		hardwareNotes: 'Supports NVIDIA CUDA, AMD ROCm, Intel Arc Vulkan, Apple Silicon, and CPU.',
		installEasy: 'curl -fsSL https://ollama.com/install.sh | sh',
		installRecommended: 'yay -S --needed ollama-vulkan',
		recommendCount: 59,
		visibilityCount: 30,
		loveCount: 65,
		downloadsCount: 3720,
		hoursOld: 3
	},
	{
		id: 'proj_open_webui',
		slug: 'open-webui',
		name: 'Open WebUI',
		tagline: 'Feature-rich, self-hosted ChatGPT-style interface for Ollama and OpenAI-compatible gateways.',
		description:
			'Supports local RAG, web search, voice, multi-model comparison, OIDC login, and connecting to Ollama or LiteLLM proxies.',
		sourceUrl: 'https://github.com/open-webui/open-webui',
		homepageUrl: 'https://openwebui.com',
		creatorName: 'Open WebUI',
		creatorUrl: 'https://github.com/open-webui',
		substackId: 'sub_ai_models',
		license: 'Open WebUI License',
		tags: ['llm-ui', 'ollama', 'rag', 'self-hosted'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Runs on ARM64 or x86_64 Docker hosts; connects to remote GPU box over Tailscale.',
		installRecommended: `services:
  open-webui:
    image: ghcr.io/open-webui/open-webui:main
    restart: unless-stopped
    ports:
      - "127.0.0.1:3080:8080"`,
		recommendCount: 55,
		visibilityCount: 28,
		loveCount: 62,
		downloadsCount: 3180,
		hoursOld: 4
	},
	{
		id: 'proj_litellm',
		slug: 'litellm',
		name: 'LiteLLM',
		tagline: 'Unified OpenAI-compatible proxy gateway routing across 100+ local and cloud LLM providers.',
		description:
			'Centralizes model aliases, fallbacks, rate limits, and local Ollama + cloud API routing behind a single private endpoint.',
		sourceUrl: 'https://github.com/BerriAI/litellm',
		homepageUrl: 'https://www.litellm.ai',
		creatorName: 'BerriAI',
		creatorUrl: 'https://github.com/BerriAI',
		substackId: 'sub_local_inference',
		license: 'MIT',
		tags: ['llm-proxy', 'openai-api', 'routing', 'ai'],
		platforms: ['linux', 'macos', 'docker'],
		hardwareNotes: 'Lightweight Python proxy; runs on workstation, NAS, or ARM VM.',
		installRecommended: 'pip install "litellm[proxy]" && litellm --config config.yaml --port 4000',
		recommendCount: 38,
		visibilityCount: 23,
		loveCount: 39,
		downloadsCount: 1470,
		hoursOld: 9
	},
	{
		id: 'proj_searxng',
		slug: 'searxng',
		name: 'SearXNG',
		tagline: 'Privacy-respecting, self-hosted metasearch engine aggregating 70+ search services.',
		description:
			'Zero tracking, customizable bangs and engines, JSON API for AI agents, and clean dark UI.',
		sourceUrl: 'https://github.com/searxng/searxng',
		homepageUrl: 'https://docs.searxng.org',
		creatorName: 'SearXNG Contributors',
		creatorUrl: 'https://github.com/searxng',
		substackId: 'sub_browsers',
		license: 'AGPL-3.0',
		tags: ['search', 'privacy', 'metasearch', 'self-hosted'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Runs in ~100 MB RAM on NAS or micro VM.',
		installRecommended: `services:
  searxng:
    image: searxng/searxng:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:8888:8080"`,
		recommendCount: 46,
		visibilityCount: 25,
		loveCount: 53,
		downloadsCount: 1860,
		hoursOld: 7
	},
	{
		id: 'proj_homepage',
		slug: 'homepage',
		name: 'Homepage',
		tagline: 'Fast, statically generated, YAML-configured homelab dashboard with live service widgets.',
		description:
			'Displays Docker container status, system stats, and live API widgets for Jellyfin, Home Assistant, AdGuard, and *arr apps.',
		sourceUrl: 'https://github.com/gethomepage/homepage',
		homepageUrl: 'https://gethomepage.dev',
		creatorName: 'gethomepage',
		creatorUrl: 'https://github.com/gethomepage',
		substackId: 'sub_homelab',
		license: 'GPL-3.0',
		tags: ['dashboard', 'homelab', 'yaml', 'docker'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Very low RAM (~60 MB); runs on NAS, Pi, or micro VM.',
		installRecommended: `services:
  homepage:
    image: ghcr.io/gethomepage/homepage:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:3000:3000"`,
		recommendCount: 48,
		visibilityCount: 22,
		loveCount: 54,
		downloadsCount: 2150,
		hoursOld: 8
	},
	{
		id: 'proj_freebsd',
		slug: 'freebsd',
		name: 'FreeBSD',
		tagline: 'Rock-solid Unix operating system renowned for ZFS, Jails, DTrace, and clean architecture.',
		description:
			'Complete, cohesively engineered BSD operating system for servers, storage appliances, routers, and minimalist KVM/desktop VMs.',
		sourceUrl: 'https://github.com/freebsd/freebsd-src',
		homepageUrl: 'https://www.freebsd.org',
		creatorName: 'The FreeBSD Project',
		creatorUrl: 'https://www.freebsd.org',
		substackId: 'sub_distros',
		license: 'BSD-2-Clause',
		tags: ['bsd', 'zfs', 'jails', 'unix'],
		platforms: ['freebsd'],
		hardwareNotes: 'Runs on x86_64, arm64, bare metal, or QEMU/KVM VMs (2+ GB RAM).',
		installManual: 'Download the official FreeBSD 14.x RELEASE ISO/VM image from https://www.freebsd.org/where/ and verify SHA512.',
		recommendCount: 41,
		visibilityCount: 19,
		loveCount: 47,
		downloadsCount: 1390,
		hoursOld: 11
	},
	{
		id: 'proj_qemu',
		slug: 'qemu-kvm',
		name: 'QEMU / KVM',
		tagline: 'Open-source machine emulator and hardware-accelerated Linux virtualization stack.',
		description:
			'Runs near-native x86_64 and ARM64 VMs (FreeBSD, Linux, macOS/Darwin, experimental OSes) with UEFI/OVMF, PCI passthrough, and headless VNC/SSH forwarding.',
		sourceUrl: 'https://github.com/qemu/qemu',
		homepageUrl: 'https://www.qemu.org',
		creatorName: 'QEMU Project',
		creatorUrl: 'https://github.com/qemu',
		substackId: 'sub_vms',
		license: 'GPL-2.0',
		tags: ['kvm', 'virtualization', 'vm', 'uefi'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Hardware KVM acceleration on Intel VT-x / AMD-V; TCG emulation for cross-arch ARM64.',
		installEasy: 'yay -S --needed qemu-desktop edk2-ovmf',
		recommendCount: 47,
		visibilityCount: 20,
		loveCount: 51,
		downloadsCount: 1820,
		hoursOld: 9
	},
	{
		id: 'proj_virt_manager',
		slug: 'virt-manager',
		name: 'virt-manager',
		tagline: 'Clean desktop GUI for creating, snapshotting, and controlling libvirt/KVM virtual machines.',
		description:
			'Lightweight GTK frontend for libvirt supporting SPICE/VNC consoles, virtual networking, storage pools, and remote QEMU hosts over SSH.',
		sourceUrl: 'https://github.com/virt-manager/virt-manager',
		homepageUrl: 'https://virt-manager.org',
		creatorName: 'virt-manager Contributors',
		creatorUrl: 'https://github.com/virt-manager',
		substackId: 'sub_vms',
		license: 'GPL-2.0',
		tags: ['libvirt', 'kvm', 'vm', 'gui'],
		platforms: ['linux', 'freebsd'],
		hardwareNotes: 'Pairs with libvirtd and qemu-desktop on Linux workstations.',
		installEasy: 'yay -S --needed virt-manager libvirt',
		recommendCount: 35,
		visibilityCount: 14,
		loveCount: 38,
		downloadsCount: 1140,
		hoursOld: 14
	}
];

export async function seedSystemInventory(db: LibSQLDatabase<typeof schema>) {
	const now = new Date();
	const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000);

	for (const p of SYSTEM_INVENTORY_PROJECTS) {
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
				submittedById: 'user_founder',
				license: p.license,
				tags: JSON.stringify(p.tags),
				platforms: JSON.stringify(p.platforms),
				hardwareNotes: p.hardwareNotes,
				installEasy: p.installEasy ?? null,
				installRecommended: p.installRecommended ?? null,
				installSecure: p.installSecure ?? null,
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

		// Also add to @oslo's My Stack as currently running
		await db
			.insert(userStackEntries)
			.values({
				id: `ust_oslo_${p.slug.replace(/-/g, '_')}`,
				userId: 'user_founder',
				projectId: p.id,
				usageStatus: 'running',
				createdAt: hoursAgo(p.hoursOld),
				updatedAt: hoursAgo(p.hoursOld)
			})
			.onConflictDoUpdate({
				target: userStackEntries.id,
				set: { usageStatus: 'running' }
			});
	}

	return SYSTEM_INVENTORY_PROJECTS.length;
}
