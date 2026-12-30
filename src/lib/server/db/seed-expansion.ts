import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import * as schema from './schema';
import {
	projectAlternatives,
	projectForks,
	projects,
	stackItems,
	stacks,
	userStackEntries
} from './schema';

interface ExpansionProject {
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
	feedSource?: 'ai' | 'people';
	submittedById?: string;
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
	inOsloStack?: boolean;
}

const EXPANSION_PROJECTS: ExpansionProject[] = [
	// === Download & Acquisition Stack ===
	{
		id: 'proj_radarr',
		slug: 'radarr',
		name: 'Radarr',
		tagline: 'Automated movie collection manager for Usenet and BitTorrent.',
		description:
			'Monitors RSS feeds via Prowlarr, upgrades quality profiles automatically, and organizes movie libraries for Jellyfin and Kodi.',
		sourceUrl: 'https://github.com/Radarr/Radarr',
		homepageUrl: 'https://radarr.video',
		creatorName: 'Radarr Team',
		creatorUrl: 'https://github.com/Radarr',
		substackId: 'sub_media',
		submittedById: 'user_founder',
		license: 'GPL-3.0',
		tags: ['arr', 'movies', 'automation', 'downloads'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'freebsd', 'web'],
		hardwareNotes: 'Low CPU; ~200 MB RAM in Docker on NAS or mini PC.',
		installRecommended: `services:
  radarr:
    image: lscr.io/linuxserver/radarr:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:7878:7878"`,
		recommendCount: 44,
		visibilityCount: 20,
		loveCount: 49,
		downloadsCount: 2420,
		hoursOld: 5,
		inOsloStack: true
	},
	{
		id: 'proj_sonarr',
		slug: 'sonarr',
		name: 'Sonarr',
		tagline: 'Smart PVR and automated TV series manager for Usenet and BitTorrent.',
		description:
			'Tracks upcoming episodes, grabs releases automatically from Prowlarr indexers, handles failed downloads, and renames files cleanly.',
		sourceUrl: 'https://github.com/Sonarr/Sonarr',
		homepageUrl: 'https://sonarr.tv',
		creatorName: 'Sonarr Team',
		creatorUrl: 'https://github.com/Sonarr',
		substackId: 'sub_media',
		submittedById: 'user_kade',
		license: 'GPL-3.0',
		tags: ['arr', 'tv', 'automation', 'downloads'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'freebsd', 'web'],
		hardwareNotes: 'Runs cleanly in ~200 MB RAM on x86_64 or arm64.',
		installRecommended: `services:
  sonarr:
    image: lscr.io/linuxserver/sonarr:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:8989:8989"`,
		recommendCount: 46,
		visibilityCount: 21,
		loveCount: 51,
		downloadsCount: 2610,
		hoursOld: 6
	},
	{
		id: 'proj_lidarr',
		slug: 'lidarr',
		name: 'Lidarr',
		tagline: 'Automated music collection manager for FLAC and lossless libraries.',
		description:
			'Tracks artists and album releases via MusicBrainz, pairs with Prowlarr/SABnzbd/qBittorrent, and feeds Navidrome cleanly.',
		sourceUrl: 'https://github.com/Lidarr/Lidarr',
		homepageUrl: 'https://lidarr.audio',
		creatorName: 'Lidarr Team',
		creatorUrl: 'https://github.com/Lidarr',
		substackId: 'sub_media',
		submittedById: 'user_founder',
		license: 'GPL-3.0',
		tags: ['arr', 'music', 'flac', 'downloads'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'freebsd', 'web'],
		hardwareNotes: 'Runs on NAS or ARM VM (~220 MB RAM).',
		installRecommended: `services:
  lidarr:
    image: lscr.io/linuxserver/lidarr:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:8686:8686"`,
		recommendCount: 27,
		visibilityCount: 15,
		loveCount: 29,
		downloadsCount: 1120,
		hoursOld: 9,
		inOsloStack: true
	},
	{
		id: 'proj_bazarr',
		slug: 'bazarr',
		name: 'Bazarr',
		tagline: 'Automated subtitle companion app for Sonarr and Radarr.',
		description:
			'Fetches, syncs, and manages subtitles across multiple providers automatically as new movies and episodes arrive.',
		sourceUrl: 'https://github.com/morpheus65535/bazarr',
		homepageUrl: 'https://www.bazarr.media',
		creatorName: 'morpheus65535',
		creatorUrl: 'https://github.com/morpheus65535',
		substackId: 'sub_media',
		submittedById: 'user_founder',
		license: 'GPL-3.0',
		tags: ['arr', 'subtitles', 'media', 'automation'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'web'],
		hardwareNotes: 'Lightweight Python container (~120 MB RAM).',
		installRecommended: `services:
  bazarr:
    image: lscr.io/linuxserver/bazarr:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:6767:6767"`,
		recommendCount: 31,
		visibilityCount: 14,
		loveCount: 33,
		downloadsCount: 1380,
		hoursOld: 10,
		inOsloStack: true
	},
	{
		id: 'proj_lazylibrarian',
		slug: 'lazylibrarian',
		name: 'LazyLibrarian',
		tagline: 'Self-hosted automated manager for ebooks, audiobooks, and magazines.',
		description:
			'Follows authors and automatically fetches ebooks and audiobooks into Kavita and Audiobookshelf libraries.',
		sourceUrl: 'https://gitlab.com/LazyLibrarian/LazyLibrarian',
		creatorName: 'LazyLibrarian Contributors',
		creatorUrl: 'https://gitlab.com/LazyLibrarian',
		substackId: 'sub_media',
		submittedById: 'user_founder',
		license: 'GPL-3.0',
		tags: ['ebooks', 'audiobooks', 'downloads', 'automation'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Runs comfortably in ~150 MB RAM on Synology NAS.',
		installRecommended: `services:
  lazylibrarian:
    image: lscr.io/linuxserver/lazylibrarian:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:5299:5299"`,
		recommendCount: 22,
		visibilityCount: 13,
		loveCount: 24,
		downloadsCount: 690,
		hoursOld: 11,
		inOsloStack: true
	},
	{
		id: 'proj_aria2',
		slug: 'aria2',
		name: 'aria2',
		tagline: 'Ultra-lightweight multi-protocol and multi-source CLI/RPC download utility.',
		description:
			'Supports HTTP/HTTPS, FTP, SFTP, BitTorrent, and Metalink with segmented multi-connection downloads and JSON-RPC control.',
		sourceUrl: 'https://github.com/aria2/aria2',
		homepageUrl: 'https://aria2.github.io',
		creatorName: 'Tatsuhiro Tsujikawa',
		creatorUrl: 'https://github.com/aria2',
		substackId: 'sub_utilities',
		submittedById: 'user_founder',
		license: 'GPL-2.0',
		tags: ['downloads', 'rpc', 'cli', 'lightweight'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'freebsd', 'android'],
		hardwareNotes: 'Uses ~15-30 MB RAM; pairs with AriaNg for a clean web UI.',
		installEasy: 'yay -S --needed aria2',
		recommendCount: 38,
		visibilityCount: 19,
		loveCount: 41,
		downloadsCount: 1790,
		hoursOld: 7,
		inOsloStack: true
	},
	{
		id: 'proj_ariang',
		slug: 'ariang',
		name: 'AriaNg',
		tagline: 'Modern, responsive, zero-dependency web frontend for aria2 JSON-RPC.',
		description:
			'Pure HTML/JS dashboard for monitoring download speeds, queuing magnet/HTTP links, and managing aria2 settings from desktop or mobile.',
		sourceUrl: 'https://github.com/mayswind/AriaNg',
		homepageUrl: 'https://ariang.mayswind.net',
		creatorName: 'mayswind',
		creatorUrl: 'https://github.com/mayswind',
		substackId: 'sub_utilities',
		submittedById: 'user_founder',
		license: 'MIT',
		tags: ['aria2', 'downloads', 'webui', 'self-hosted'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Static container (~16 MB RAM); put behind Caddy + Authelia.',
		installRecommended: `services:
  ariang:
    image: p3terx/ariang:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:6880:6880"`,
		recommendCount: 25,
		visibilityCount: 16,
		loveCount: 27,
		downloadsCount: 840,
		hoursOld: 8,
		inOsloStack: true
	},
	{
		id: 'proj_slskd',
		slug: 'slskd',
		name: 'slskd',
		tagline: 'Modern client-server Soulseek daemon with a clean web UI and REST API.',
		description:
			'Headless P2P music search and download server designed for NAS and Docker homelabs.',
		sourceUrl: 'https://github.com/slskd/slskd',
		creatorName: 'slskd Contributors',
		creatorUrl: 'https://github.com/slskd',
		substackId: 'sub_media',
		submittedById: 'user_founder',
		license: 'AGPL-3.0',
		tags: ['soulseek', 'music', 'p2p', 'downloads'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'web'],
		hardwareNotes: 'Runs in ~100 MB RAM in Docker; expose UI behind Authelia.',
		installRecommended: `services:
  slskd:
    image: slskd/slskd:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:5030:5030"`,
		recommendCount: 29,
		visibilityCount: 22,
		loveCount: 34,
		downloadsCount: 910,
		hoursOld: 6,
		inOsloStack: true
	},
	{
		id: 'proj_i2pd',
		slug: 'i2pd',
		name: 'i2pd',
		tagline: 'Fast, lightweight C++ implementation of the I2P anonymous overlay network router.',
		description:
			'Provides encrypted HTTP/SOCKS/SAM tunnels for private browsing and I2P torrenting with minimal CPU and RAM overhead.',
		sourceUrl: 'https://github.com/PurpleI2P/i2pd',
		homepageUrl: 'https://i2pd.website',
		creatorName: 'PurpleI2P',
		creatorUrl: 'https://github.com/PurpleI2P',
		substackId: 'sub_networking',
		submittedById: 'user_founder',
		license: 'BSD-3-Clause',
		tags: ['i2p', 'privacy', 'p2p', 'cpp'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'freebsd', 'android'],
		hardwareNotes: 'Much lower RAM than Java I2P; runs cleanly on NAS or Pi.',
		installRecommended: `services:
  i2pd:
    image: purplei2p/i2pd:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:4444:4444"
      - "127.0.0.1:7070:7070"`,
		recommendCount: 24,
		visibilityCount: 19,
		loveCount: 26,
		downloadsCount: 620,
		hoursOld: 12,
		inOsloStack: true
	},
	{
		id: 'proj_seerr',
		slug: 'seerr',
		name: 'Seerr',
		tagline: 'Unified open-source media request and discovery hub for Jellyfin, Plex, Radarr, and Sonarr.',
		description:
			'Community continuation merging Overseerr and Jellyseerr into a single actively maintained request portal.',
		sourceUrl: 'https://github.com/seerr-team/seerr',
		creatorName: 'Seerr Team',
		creatorUrl: 'https://github.com/seerr-team',
		substackId: 'sub_media',
		submittedById: 'user_founder',
		license: 'MIT',
		tags: ['jellyfin', 'arr', 'requests', 'self-hosted'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Runs cleanly on ARM64 (Oracle ARM) and x86_64 Docker hosts.',
		installRecommended: `services:
  seerr:
    image: ghcr.io/seerr-team/seerr:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:5055:5055"`,
		recommendCount: 31,
		visibilityCount: 25,
		loveCount: 36,
		downloadsCount: 1050,
		hoursOld: 4,
		inOsloStack: true
	},

	// === Virtual Machines, Containers & DevOps ===
	{
		id: 'proj_proxmox',
		slug: 'proxmox-ve',
		name: 'Proxmox VE',
		tagline: 'Open-source Type-1 hypervisor uniting KVM virtual machines, LXC containers, and ZFS.',
		description:
			'Complete web-managed virtualization platform with snapshots, clustering, backup integration, and GPU/PCIe passthrough.',
		sourceUrl: 'https://git.proxmox.com/',
		homepageUrl: 'https://www.proxmox.com/en/proxmox-ve',
		creatorName: 'Proxmox Server Solutions',
		creatorUrl: 'https://www.proxmox.com',
		substackId: 'sub_vms',
		submittedById: 'user_kade',
		license: 'AGPL-3.0',
		tags: ['hypervisor', 'kvm', 'lxc', 'zfs'],
		platforms: ['linux', 'web'],
		hardwareNotes: 'Bare-metal x86_64 server or mini PC (Intel N100+ with 8+ GB RAM).',
		installManual: 'Flash the official Proxmox VE ISO to USB and install bare-metal on your host.',
		recommendCount: 63,
		visibilityCount: 28,
		loveCount: 70,
		downloadsCount: 3940,
		hoursOld: 5
	},
	{
		id: 'proj_docker_compose',
		slug: 'docker-compose',
		name: 'Docker Compose',
		tagline: 'Declarative multi-container YAML orchestration for reproducible self-hosted stacks.',
		description:
			'Defines networks, volumes, healthchecks, and pinned images in a single auditable compose.yaml file.',
		sourceUrl: 'https://github.com/docker/compose',
		homepageUrl: 'https://docs.docker.com/compose/',
		creatorName: 'Docker',
		creatorUrl: 'https://github.com/docker',
		substackId: 'sub_containers',
		submittedById: 'user_kade',
		license: 'Apache-2.0',
		tags: ['docker', 'containers', 'yaml', 'self-hosted'],
		platforms: ['linux', 'macos', 'windows'],
		hardwareNotes: 'Works on x86_64, ARM64, Raspberry Pi, and Synology NAS.',
		installEasy: 'yay -S --needed docker docker-compose',
		recommendCount: 58,
		visibilityCount: 21,
		loveCount: 55,
		downloadsCount: 4400,
		hoursOld: 14,
		inOsloStack: true
	},
	{
		id: 'proj_orbstack',
		slug: 'orbstack',
		name: 'OrbStack',
		tagline: 'Fast, ultra-lightweight Docker Desktop alternative and Linux VM runner for macOS.',
		description:
			'Starts in under 2 seconds, uses a fraction of the RAM and battery of Docker Desktop, and integrates seamlessly with Apple Silicon.',
		sourceUrl: 'https://orbstack.dev',
		homepageUrl: 'https://orbstack.dev',
		creatorName: 'OrbStack',
		creatorUrl: 'https://orbstack.dev',
		substackId: 'sub_containers',
		submittedById: 'user_mira',
		license: 'Proprietary (Free Personal)',
		tags: ['docker', 'macos', 'apple-silicon', 'linux-vm'],
		platforms: ['macos'],
		hardwareNotes: 'Optimized for Apple Silicon (M1-M4) and Intel Macs.',
		installEasy: 'brew install orbstack',
		recommendCount: 45,
		visibilityCount: 24,
		loveCount: 52,
		downloadsCount: 2180,
		hoursOld: 7
	},
	{
		id: 'proj_coolify',
		slug: 'coolify',
		name: 'Coolify',
		tagline: 'Self-hostable open-source PaaS alternative to Vercel, Netlify, and Heroku.',
		description:
			'Deploy Git repos, Docker Compose stacks, and Postgres/Redis databases to any VPS or home server with automatic TLS.',
		sourceUrl: 'https://github.com/coollabsio/coolify',
		homepageUrl: 'https://coolify.io',
		creatorName: 'Andras Bacsai',
		creatorUrl: 'https://github.com/coollabsio',
		substackId: 'sub_devops',
		submittedById: 'user_kade',
		license: 'Apache-2.0',
		tags: ['paas', 'docker', 'git-deploy', 'self-hosted'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: '2+ GB RAM VPS or homelab host (x86_64 or arm64).',
		installSecure: 'Inspect https://cdn.coollabs.io/coolify/install.sh before running on a dedicated host.',
		recommendCount: 53,
		visibilityCount: 31,
		loveCount: 59,
		downloadsCount: 2790,
		hoursOld: 4
	},
	{
		id: 'proj_gitea',
		slug: 'gitea',
		name: 'Gitea',
		tagline: 'Fast, lightweight self-hosted Git service with Actions CI/CD in a single Go binary.',
		description:
			'Low-footprint Git hosting supporting pull requests, container registry, wikis, and SSH/HTTPS cloning.',
		sourceUrl: 'https://github.com/go-gitea/gitea',
		homepageUrl: 'https://about.gitea.com',
		creatorName: 'Gitea',
		creatorUrl: 'https://github.com/go-gitea',
		substackId: 'sub_devops',
		feedSource: 'ai',
		license: 'MIT',
		tags: ['git', 'go', 'self-hosted', 'ci-cd'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'freebsd', 'web'],
		hardwareNotes: 'Runs on Raspberry Pi, NAS, or ARM VM (~120 MB RAM).',
		installRecommended: `services:
  gitea:
    image: gitea/gitea:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:3000:3000"`,
		recommendCount: 36,
		visibilityCount: 15,
		loveCount: 34,
		downloadsCount: 1920,
		hoursOld: 19
	},

	// === Editors, Terminals & CLI ===
	{
		id: 'proj_ghostty',
		slug: 'ghostty',
		name: 'Ghostty',
		tagline: 'Fast, native, feature-rich GPU-accelerated terminal emulator written in Zig.',
		description:
			'Uses native platform UI (SwiftUI on macOS, GTK4 on Linux) with zero-config sensible defaults and blazingly fast Metal/OpenGL rendering.',
		sourceUrl: 'https://github.com/ghostty-org/ghostty',
		homepageUrl: 'https://ghostty.org',
		creatorName: 'Mitchell Hashimoto',
		creatorUrl: 'https://github.com/mitchellh',
		substackId: 'sub_terminals',
		submittedById: 'user_mira',
		license: 'MIT',
		tags: ['terminal', 'zig', 'gpu', 'native'],
		platforms: ['linux', 'macos'],
		hardwareNotes: 'Native Metal on Apple Silicon and OpenGL/GTK4 on Wayland/Linux.',
		installEasy: 'yay -S --needed ghostty',
		installRecommended: 'brew install --cask ghostty',
		recommendCount: 54,
		visibilityCount: 35,
		loveCount: 64,
		downloadsCount: 2860,
		hoursOld: 2
	},
	{
		id: 'proj_zed',
		slug: 'zed',
		name: 'Zed',
		tagline: 'High-performance, GPU-accelerated Rust code editor built for speed and AI workflows.',
		description:
			'Opens massive repos instantaneously with native Vulkan/Metal rendering, built-in LSP, MCP/agent panels, and zero Electron lag.',
		sourceUrl: 'https://github.com/zed-industries/zed',
		homepageUrl: 'https://zed.dev',
		creatorName: 'Zed Industries',
		creatorUrl: 'https://github.com/zed-industries',
		substackId: 'sub_editors',
		submittedById: 'user_mira',
		license: 'GPL-3.0',
		tags: ['editor', 'rust', 'gpu', 'ai-coding'],
		platforms: ['linux', 'macos', 'windows'],
		hardwareNotes: 'Requires Vulkan on Linux or Metal on macOS; flies on Apple Silicon and Intel Arc.',
		installEasy: 'yay -S --needed zed',
		recommendCount: 51,
		visibilityCount: 30,
		loveCount: 58,
		downloadsCount: 2540,
		hoursOld: 3
	},
	{
		id: 'proj_neovim',
		slug: 'neovim',
		name: 'Neovim',
		tagline: 'Hyperextensible, Lua-scripted terminal editor with native LSP and Tree-sitter.',
		description:
			'Modern fork of Vim engineered for asynchronous plugins, fast startup, and headless remote editing over SSH.',
		sourceUrl: 'https://github.com/neovim/neovim',
		homepageUrl: 'https://neovim.io',
		creatorName: 'Neovim Contributors',
		creatorUrl: 'https://github.com/neovim',
		substackId: 'sub_editors',
		submittedById: 'user_vex',
		license: 'Apache-2.0',
		tags: ['editor', 'lua', 'lsp', 'terminal'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Runs anywhere from tiny VPSs to full dev workstations.',
		installEasy: 'yay -S --needed neovim',
		recommendCount: 56,
		visibilityCount: 22,
		loveCount: 65,
		downloadsCount: 3340,
		hoursOld: 11
	},
	{
		id: 'proj_ripgrep',
		slug: 'ripgrep',
		name: 'ripgrep (rg)',
		tagline: 'Blazing-fast recursive regex search tool that respects .gitignore automatically.',
		description:
			'Rust-powered grep replacement using SIMD and smart directory traversal to search gigabytes of source code in milliseconds.',
		sourceUrl: 'https://github.com/BurntSushi/ripgrep',
		creatorName: 'Andrew Gallant',
		creatorUrl: 'https://github.com/BurntSushi',
		substackId: 'sub_tiny',
		submittedById: 'user_vex',
		license: 'MIT',
		tags: ['rust', 'search', 'cli', 'grep'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Single static Rust binary; zero dependencies.',
		installEasy: 'yay -S --needed ripgrep',
		recommendCount: 52,
		visibilityCount: 17,
		loveCount: 59,
		downloadsCount: 2740,
		hoursOld: 15
	},
	{
		id: 'proj_termux',
		slug: 'termux',
		name: 'Termux',
		tagline: 'Full Linux terminal environment, OpenSSH server, and package manager on Android.',
		description:
			'Run bash, tmux, Python, Node, Git, SFTP/sshd, and automation scripts directly on Android phones with zero root required.',
		sourceUrl: 'https://github.com/termux/termux-app',
		homepageUrl: 'https://termux.dev',
		creatorName: 'Termux Contributors',
		creatorUrl: 'https://github.com/termux',
		substackId: 'sub_terminals',
		submittedById: 'user_founder',
		license: 'GPL-3.0',
		tags: ['android', 'terminal', 'ssh', 'linux'],
		platforms: ['android'],
		hardwareNotes: 'Install the F-Droid or GitHub release build (avoid outdated Play Store build).',
		installManual: 'Install Termux and Termux:Boot from F-Droid or GitHub Releases.',
		recommendCount: 47,
		visibilityCount: 23,
		loveCount: 55,
		downloadsCount: 2190,
		hoursOld: 8,
		inOsloStack: true
	},

	// === Local AI, Voice & Generative Media ===
	{
		id: 'proj_vllm',
		slug: 'vllm',
		name: 'vLLM',
		tagline: 'High-throughput, PagedAttention LLM inference and serving engine.',
		description:
			'Production-grade OpenAI-compatible serving engine delivering massive token throughput for concurrent agents and multi-GPU rigs.',
		sourceUrl: 'https://github.com/vllm-project/vllm',
		homepageUrl: 'https://docs.vllm.ai',
		creatorName: 'vLLM Team',
		creatorUrl: 'https://github.com/vllm-project',
		substackId: 'sub_local_inference',
		submittedById: 'user_mira',
		license: 'Apache-2.0',
		tags: ['llm', 'cuda', 'inference', 'serving'],
		platforms: ['linux', 'docker'],
		hardwareNotes: 'Best on NVIDIA CUDA or AMD ROCm GPUs with 16+ GB VRAM.',
		installRecommended: 'pip install vllm && vllm serve Qwen/Qwen2.5-7B-Instruct',
		recommendCount: 48,
		visibilityCount: 27,
		loveCount: 50,
		downloadsCount: 2350,
		hoursOld: 6
	},
	{
		id: 'proj_comfyui',
		slug: 'comfyui',
		name: 'ComfyUI',
		tagline: 'Modular node-based workflow engine for local image, video, and audio diffusion models.',
		description:
			'Build reproducible visual pipelines for Flux, SDXL, Wan video, and LoRAs with low-VRAM smart offloading.',
		sourceUrl: 'https://github.com/comfyanonymous/ComfyUI',
		creatorName: 'comfyanonymous',
		creatorUrl: 'https://github.com/comfyanonymous',
		substackId: 'sub_voice',
		submittedById: 'user_mira',
		license: 'GPL-3.0',
		tags: ['diffusion', 'image-gen', 'video-gen', 'local-ai'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'web'],
		hardwareNotes: 'Supports NVIDIA CUDA, AMD ROCm, Intel Arc, and Apple Silicon MPS.',
		installManual: 'git clone https://github.com/comfyanonymous/ComfyUI && pip install -r requirements.txt && python main.py',
		recommendCount: 55,
		visibilityCount: 33,
		loveCount: 62,
		downloadsCount: 3120,
		hoursOld: 4
	},
	{
		id: 'proj_whisper_cpp',
		slug: 'whisper-cpp',
		name: 'whisper.cpp',
		tagline: 'Ultra-fast C/C++ local speech-to-text engine running Whisper models on CPU or GPU.',
		description:
			'Zero-dependency local audio transcription with real-time streaming, CoreML/Metal on Apple Silicon, and Vulkan/CUDA acceleration.',
		sourceUrl: 'https://github.com/ggml-org/whisper.cpp',
		creatorName: 'ggml-org',
		creatorUrl: 'https://github.com/ggml-org',
		substackId: 'sub_voice',
		submittedById: 'user_mira',
		license: 'MIT',
		tags: ['stt', 'voice', 'cpp', 'local-ai'],
		platforms: ['linux', 'macos', 'windows', 'android', 'ios'],
		hardwareNotes: 'Runs real-time on CPU, Apple Silicon Metal, NVIDIA CUDA, and Intel Vulkan.',
		installRecommended: 'git clone https://github.com/ggml-org/whisper.cpp && cmake -B build && cmake --build build -j',
		recommendCount: 49,
		visibilityCount: 25,
		loveCount: 56,
		downloadsCount: 2240,
		hoursOld: 7
	},
	{
		id: 'proj_kokoro_tts',
		slug: 'kokoro-tts',
		name: 'Kokoro TTS',
		tagline: 'Fast, natural 82M-parameter open-weights local text-to-speech model.',
		description:
			'Generates studio-grade speech faster than real time even on CPU, with an OpenAI-compatible local TTS server option.',
		sourceUrl: 'https://github.com/hexgrad/kokoro',
		creatorName: 'hexgrad',
		creatorUrl: 'https://github.com/hexgrad',
		substackId: 'sub_voice',
		submittedById: 'user_mira',
		license: 'Apache-2.0',
		tags: ['tts', 'voice', 'open-weights', 'local-ai'],
		platforms: ['linux', 'macos', 'windows', 'docker'],
		hardwareNotes: 'Runs fast on CPU-only boxes, Apple Silicon, or any GPU.',
		installRecommended: 'pip install kokoro soundfile',
		recommendCount: 43,
		visibilityCount: 29,
		loveCount: 51,
		downloadsCount: 1680,
		hoursOld: 5
	},

	// === Networking, Security & Storage ===
	{
		id: 'proj_pihole',
		slug: 'pi-hole',
		name: 'Pi-hole',
		tagline: 'Battle-tested Linux network-level DNS ad and tracker sinkhole.',
		description:
			'Blocks ads and telemetry across every device on your LAN with detailed query logs and local DNS records.',
		sourceUrl: 'https://github.com/pi-hole/pi-hole',
		homepageUrl: 'https://pi-hole.net',
		creatorName: 'Pi-hole LLC',
		creatorUrl: 'https://github.com/pi-hole',
		substackId: 'sub_networking',
		submittedById: 'user_kade',
		license: 'EUPL-1.2',
		tags: ['dns', 'adblock', 'raspberry-pi', 'homelab'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Runs on any Raspberry Pi, NAS, or low-RAM Linux VM.',
		installRecommended: `services:
  pihole:
    image: pihole/pihole:latest
    restart: unless-stopped
    ports:
      - "53:53/tcp"
      - "53:53/udp"`,
		recommendCount: 48,
		visibilityCount: 18,
		loveCount: 51,
		downloadsCount: 2980,
		hoursOld: 16
	},
	{
		id: 'proj_wireguard',
		slug: 'wireguard',
		name: 'WireGuard',
		tagline: 'Fast, modern, cryptographically lean kernel-space VPN tunnel.',
		description:
			'Tiny auditable codebase delivering line-rate encrypted site-to-site and client VPN tunnels across every major OS.',
		sourceUrl: 'https://git.zx2c4.com/wireguard-linux/',
		homepageUrl: 'https://www.wireguard.com',
		creatorName: 'Jason A. Donenfeld',
		creatorUrl: 'https://www.wireguard.com',
		substackId: 'sub_networking',
		submittedById: 'user_vex',
		license: 'GPL-2.0',
		tags: ['vpn', 'kernel', 'networking', 'security'],
		platforms: ['linux', 'macos', 'windows', 'android', 'ios', 'freebsd'],
		hardwareNotes: 'Built into Linux and FreeBSD kernels; negligible CPU overhead on routers.',
		installEasy: 'yay -S --needed wireguard-tools',
		recommendCount: 60,
		visibilityCount: 22,
		loveCount: 64,
		downloadsCount: 3560,
		hoursOld: 13
	},
	{
		id: 'proj_opnsense',
		slug: 'opnsense',
		name: 'OPNsense',
		tagline: 'Open-source FreeBSD-based firewall, router, IDS/IPS, and WireGuard gateway.',
		description:
			'Modern, cleanly maintained BSD firewall appliance with VLANs, CrowdSec/Suricata plugins, and full web/API management.',
		sourceUrl: 'https://github.com/opnsense/core',
		homepageUrl: 'https://opnsense.org',
		creatorName: 'Deciso / OPNsense',
		creatorUrl: 'https://github.com/opnsense',
		substackId: 'sub_networking',
		submittedById: 'user_kade',
		license: 'BSD-2-Clause',
		tags: ['firewall', 'router', 'freebsd', 'ids'],
		platforms: ['freebsd', 'web'],
		hardwareNotes: 'Runs on dual-NIC mini PCs (Intel N100) or Proxmox/KVM VMs.',
		installManual: 'Download the OPNsense FreeBSD image from https://opnsense.org/download/ and flash to USB.',
		recommendCount: 47,
		visibilityCount: 21,
		loveCount: 52,
		downloadsCount: 2040,
		hoursOld: 12
	},
	{
		id: 'proj_truenas',
		slug: 'truenas-scale',
		name: 'TrueNAS SCALE',
		tagline: 'Open-source OpenZFS storage and NAS operating system with Docker and KVM support.',
		description:
			'Enterprise-grade ZFS snapshots, scrubs, SMB/NFS/S3 shares, and built-in app hosting for DIY homelab NAS boxes.',
		sourceUrl: 'https://github.com/truenas/middleware',
		homepageUrl: 'https://www.truenas.com/truenas-scale/',
		creatorName: 'iXsystems',
		creatorUrl: 'https://github.com/truenas',
		substackId: 'sub_storage',
		submittedById: 'user_kade',
		license: 'BSD-3-Clause',
		tags: ['zfs', 'nas', 'storage', 'homelab'],
		platforms: ['linux', 'web'],
		hardwareNotes: 'x86_64 NAS hardware with 16+ GB RAM recommended for ZFS ARC.',
		installManual: 'Install bare-metal from the official TrueNAS SCALE ISO.',
		recommendCount: 44,
		visibilityCount: 19,
		loveCount: 46,
		downloadsCount: 2290,
		hoursOld: 17
	},
	{
		id: 'proj_bitwarden',
		slug: 'bitwarden',
		name: 'Bitwarden',
		tagline: 'Open-source, audited cross-platform password and passkey manager.',
		description:
			'Native apps and browser extensions for Linux, macOS, Windows, Android, and iOS that connect seamlessly to self-hosted Vaultwarden.',
		sourceUrl: 'https://github.com/bitwarden/clients',
		homepageUrl: 'https://bitwarden.com',
		creatorName: 'Bitwarden',
		creatorUrl: 'https://github.com/bitwarden',
		substackId: 'sub_security',
		submittedById: 'user_founder',
		license: 'GPL-3.0',
		tags: ['passwords', 'passkeys', 'security', 'mobile'],
		platforms: ['linux', 'macos', 'windows', 'android', 'ios', 'web'],
		hardwareNotes: 'Official clients point directly at your self-hosted Vaultwarden URL.',
		installEasy: 'yay -S --needed bitwarden',
		recommendCount: 53,
		visibilityCount: 20,
		loveCount: 57,
		downloadsCount: 3180,
		hoursOld: 10,
		inOsloStack: true
	},

	// === Mobile, Utilities, Databases & Browsers ===
	{
		id: 'proj_localsend',
		slug: 'localsend',
		name: 'LocalSend',
		tagline: 'Open-source, zero-cloud AirDrop alternative for sharing files across every OS on LAN.',
		description:
			'Instantly beams photos, APKs, and files between Linux, macOS, Windows, Android, and iOS over local Wi-Fi with TLS encryption.',
		sourceUrl: 'https://github.com/localsend/localsend',
		homepageUrl: 'https://localsend.org',
		creatorName: 'Tien Do Nam',
		creatorUrl: 'https://github.com/localsend',
		substackId: 'sub_utilities',
		submittedById: 'user_mira',
		license: 'MIT',
		tags: ['file-transfer', 'airdrop', 'lan', 'cross-platform'],
		platforms: ['linux', 'macos', 'windows', 'android', 'ios'],
		hardwareNotes: 'Works completely offline over local Wi-Fi; zero accounts.',
		installEasy: 'yay -S --needed localsend-bin',
		recommendCount: 59,
		visibilityCount: 31,
		loveCount: 68,
		downloadsCount: 3340,
		hoursOld: 3
	},
	{
		id: 'proj_bluebubbles',
		slug: 'bluebubbles',
		name: 'BlueBubbles',
		tagline: 'Open-source iMessage bridge bringing Apple messaging to Android, Linux, Windows, and Web.',
		description:
			'Runs a lightweight server on a Mac (such as a MacBook Air or Mac mini) and relays iMessages securely to your Android phone and Linux desktop.',
		sourceUrl: 'https://github.com/BlueBubblesApp/bluebubbles-server',
		homepageUrl: 'https://bluebubbles.app',
		creatorName: 'BlueBubbles Team',
		creatorUrl: 'https://github.com/BlueBubblesApp',
		substackId: 'sub_tools',
		submittedById: 'user_founder',
		license: 'GPL-3.0',
		tags: ['imessage', 'macos', 'android', 'bridge'],
		platforms: ['macos', 'android', 'linux', 'windows', 'web'],
		hardwareNotes: 'Requires an always-on macOS host (old MacBook Air or Mac mini works great).',
		installManual: 'Install BlueBubbles Server on macOS and connect the Android/Linux client.',
		recommendCount: 32,
		visibilityCount: 22,
		loveCount: 37,
		downloadsCount: 1190,
		hoursOld: 9,
		inOsloStack: true
	},
	{
		id: 'proj_duckdb',
		slug: 'duckdb',
		name: 'DuckDB',
		tagline: 'In-process analytical SQL database that queries Parquet, CSV, and JSON at blazing speed.',
		description:
			'Zero-server OLAP engine embedded in a single binary or library, crunching millions of local rows in milliseconds.',
		sourceUrl: 'https://github.com/duckdb/duckdb',
		homepageUrl: 'https://duckdb.org',
		creatorName: 'DuckDB Foundation',
		creatorUrl: 'https://github.com/duckdb',
		substackId: 'sub_databases',
		submittedById: 'user_mira',
		license: 'MIT',
		tags: ['sql', 'analytics', 'parquet', 'embedded'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Single binary; vectorizes cleanly across multi-core CPUs.',
		installEasy: 'yay -S --needed duckdb',
		recommendCount: 49,
		visibilityCount: 26,
		loveCount: 54,
		downloadsCount: 2150,
		hoursOld: 8
	},
	{
		id: 'proj_sqlite',
		slug: 'sqlite',
		name: 'SQLite',
		tagline: 'Zero-config, single-file relational SQL database with WAL mode and FTS5 full-text search.',
		description:
			'Powers billions of apps and lightweight self-hosted services (including Stacks itself) with zero server maintenance.',
		sourceUrl: 'https://www.sqlite.org/src',
		homepageUrl: 'https://www.sqlite.org',
		creatorName: 'D. Richard Hipp',
		creatorUrl: 'https://www.sqlite.org',
		substackId: 'sub_databases',
		submittedById: 'user_founder',
		license: 'Public Domain',
		tags: ['sql', 'embedded', 'fts5', 'zero-config'],
		platforms: ['linux', 'macos', 'windows', 'android', 'ios', 'freebsd'],
		hardwareNotes: 'Runs everywhere with virtually zero RAM overhead.',
		installEasy: 'yay -S --needed sqlite',
		recommendCount: 62,
		visibilityCount: 21,
		loveCount: 67,
		downloadsCount: 4820,
		hoursOld: 18,
		inOsloStack: true
	},
	{
		id: 'proj_postgresql',
		slug: 'postgresql',
		name: 'PostgreSQL',
		tagline: 'World-class open-source relational database with JSONB, pgvector, and rock-solid ACID.',
		description:
			'The default production database behind Immich, Paperless-ngx, Guacamole, and modern self-hosted web apps.',
		sourceUrl: 'https://github.com/postgres/postgres',
		homepageUrl: 'https://www.postgresql.org',
		creatorName: 'PostgreSQL Global Development Group',
		creatorUrl: 'https://www.postgresql.org',
		substackId: 'sub_databases',
		submittedById: 'user_kade',
		license: 'PostgreSQL',
		tags: ['sql', 'pgvector', 'database', 'acid'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'freebsd'],
		hardwareNotes: 'Runs cleanly in Docker on x86_64 and arm64.',
		installRecommended: `services:
  postgres:
    image: postgres:16-alpine
    restart: unless-stopped`,
		recommendCount: 58,
		visibilityCount: 20,
		loveCount: 60,
		downloadsCount: 4210,
		hoursOld: 15
	},
	{
		id: 'proj_librewolf',
		slug: 'librewolf',
		name: 'LibreWolf',
		tagline: 'Privacy-hardened community fork of Firefox with telemetry stripped and uBlock preinstalled.',
		description:
			'Tracks upstream Firefox security releases closely while disabling Pocket, telemetry, and tracking defaults out of the box.',
		sourceUrl: 'https://codeberg.org/librewolf/source',
		homepageUrl: 'https://librewolf.net',
		creatorName: 'LibreWolf Community',
		creatorUrl: 'https://codeberg.org/librewolf',
		substackId: 'sub_browsers',
		submittedById: 'user_vex',
		license: 'MPL-2.0',
		tags: ['browser', 'privacy', 'firefox-fork', 'security'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Native Wayland support on Linux.',
		installEasy: 'yay -S --needed librewolf-bin',
		recommendCount: 41,
		visibilityCount: 22,
		loveCount: 45,
		downloadsCount: 1840,
		hoursOld: 10
	},
	{
		id: 'proj_brave',
		slug: 'brave',
		name: 'Brave',
		tagline: 'Fast Chromium browser with native Rust ad/tracker shields and zero Google sync telemetry.',
		description:
			'Full Chrome extension and web-app compatibility with built-in ad blocking and vertical tabs.',
		sourceUrl: 'https://github.com/brave/brave-browser',
		homepageUrl: 'https://brave.com',
		creatorName: 'Brave Software',
		creatorUrl: 'https://github.com/brave',
		substackId: 'sub_browsers',
		submittedById: 'user_founder',
		license: 'MPL-2.0',
		tags: ['browser', 'chromium', 'privacy', 'adblock'],
		platforms: ['linux', 'macos', 'windows', 'android', 'ios'],
		hardwareNotes: 'Hardware video decode on Linux/macOS/Windows + mobile sync.',
		installEasy: 'yay -S --needed brave-bin',
		recommendCount: 39,
		visibilityCount: 17,
		loveCount: 40,
		downloadsCount: 2490,
		hoursOld: 14,
		inOsloStack: true
	},
	{
		id: 'proj_redlib',
		slug: 'redlib',
		name: 'Redlib',
		tagline: 'Private, lightweight Rust alternative frontend for browsing Reddit without ads or tracking.',
		description:
			'Community continuation of Libreddit that proxies media and renders clean, fast pages with zero JS bloat.',
		sourceUrl: 'https://github.com/redlib-org/redlib',
		creatorName: 'redlib-org',
		creatorUrl: 'https://github.com/redlib-org',
		substackId: 'sub_browsers',
		submittedById: 'user_founder',
		license: 'AGPL-3.0',
		tags: ['reddit', 'privacy', 'rust', 'self-hosted'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Uses ~20 MB RAM in Docker.',
		installRecommended: `services:
  redlib:
    image: quay.io/redlib/redlib:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:8086:8080"`,
		recommendCount: 26,
		visibilityCount: 19,
		loveCount: 30,
		downloadsCount: 740,
		hoursOld: 11,
		inOsloStack: true
	},
	{
		id: 'proj_anki',
		slug: 'anki',
		name: 'Anki',
		tagline: 'Open-source FSRS spaced-repetition flashcard system for long-term memory mastery.',
		description:
			'Programmable flashcards with FSRS scheduling, LaTeX/code blocks, and self-hostable sync server support.',
		sourceUrl: 'https://github.com/ankitects/anki',
		homepageUrl: 'https://apps.ankiweb.net',
		creatorName: 'Ankitects',
		creatorUrl: 'https://github.com/ankitects',
		substackId: 'sub_knowledge',
		submittedById: 'user_founder',
		license: 'AGPL-3.0',
		tags: ['learning', 'flashcards', 'fsrs', 'local-first'],
		platforms: ['linux', 'macos', 'windows', 'android', 'ios'],
		hardwareNotes: 'Desktop + AnkiDroid (Android) + AnkiMobile (iOS).',
		installEasy: 'yay -S --needed anki',
		recommendCount: 44,
		visibilityCount: 18,
		loveCount: 51,
		downloadsCount: 2130,
		hoursOld: 15,
		inOsloStack: true
	},
	{
		id: 'proj_feishin',
		slug: 'feishin',
		name: 'Feishin',
		tagline: 'Sleek, modern cross-platform desktop and web music player for Navidrome and Jellyfin.',
		description:
			'Brings Spotify-grade polish, lyrics, smart playlists, and gapless playback to your self-hosted FLAC library.',
		sourceUrl: 'https://github.com/jeffvli/feishin',
		creatorName: 'jeffvli',
		creatorUrl: 'https://github.com/jeffvli',
		substackId: 'sub_media',
		submittedById: 'user_founder',
		license: 'GPL-3.0',
		tags: ['music', 'navidrome', 'jellyfin', 'desktop'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'web'],
		hardwareNotes: 'Connects directly to Navidrome or Jellyfin over LAN or Tailscale.',
		installEasy: 'yay -S --needed feishin',
		recommendCount: 31,
		visibilityCount: 21,
		loveCount: 38,
		downloadsCount: 980,
		hoursOld: 7,
		inOsloStack: true
	},
	{
		id: 'proj_mosquitto',
		slug: 'mosquitto',
		name: 'Eclipse Mosquitto',
		tagline: 'Lightweight, rock-solid open-source MQTT message broker for IoT and Home Assistant.',
		description:
			'Tiny C broker routing sensor telemetry, smart-home commands, and TV/device bridges in under 10 MB RAM.',
		sourceUrl: 'https://github.com/eclipse-mosquitto/mosquitto',
		homepageUrl: 'https://mosquitto.org',
		creatorName: 'Eclipse Foundation',
		creatorUrl: 'https://github.com/eclipse-mosquitto',
		substackId: 'sub_automation',
		submittedById: 'user_founder',
		license: 'EPL-2.0',
		tags: ['mqtt', 'iot', 'home-assistant', 'c'],
		platforms: ['linux', 'macos', 'windows', 'docker', 'freebsd'],
		hardwareNotes: 'Uses <10 MB RAM on NAS, Raspberry Pi, or router.',
		installRecommended: `services:
  mosquitto:
    image: eclipse-mosquitto:2
    restart: unless-stopped
    ports:
      - "1883:1883"`,
		recommendCount: 36,
		visibilityCount: 14,
		loveCount: 37,
		downloadsCount: 1620,
		hoursOld: 16,
		inOsloStack: true
	}
];

interface ExpansionStack {
	id: string;
	slug: string;
	name: string;
	purpose: string;
	description: string;
	tier: 'official' | 'community';
	substackId: string;
	createdById: string;
	installCompose: string;
	installGuide: string;
	recommendCount: number;
	visibilityCount: number;
	loveCount: number;
	downloadsCount: number;
	usedInLabsCount: number;
	hoursOld: number;
	items: Array<{ projectId: string; role: string }>;
}

const EXPANSION_STACKS: ExpansionStack[] = [
	{
		id: 'stack_download_hub',
		slug: 'automated-homelab-download-stack',
		name: 'Automated Homelab Download Stack',
		purpose: 'Unified Usenet, BitTorrent, Soulseek, and HTTP/RPC download pipeline with automated media sorting.',
		description:
			'Combines Prowlarr indexers, SABnzbd (SSL Usenet), qBittorrent (torrents), aria2 + AriaNg (direct/RPC), slskd (Soulseek music), and the full *arr automation suite (Radarr, Sonarr, Lidarr, Bazarr, LazyLibrarian, Seerr) behind Caddy + Authelia.',
		tier: 'official',
		substackId: 'sub_media',
		createdById: 'user_founder',
		installCompose: `services:
  prowlarr:
    image: lscr.io/linuxserver/prowlarr:latest
    restart: unless-stopped
    ports: ["127.0.0.1:9696:9696"]
  sabnzbd:
    image: lscr.io/linuxserver/sabnzbd:latest
    restart: unless-stopped
    ports: ["127.0.0.1:8085:8080"]
  qbittorrent:
    image: lscr.io/linuxserver/qbittorrent:latest
    restart: unless-stopped
    ports: ["127.0.0.1:18080:8080"]
  radarr:
    image: lscr.io/linuxserver/radarr:latest
    restart: unless-stopped
    ports: ["127.0.0.1:7878:7878"]
  sonarr:
    image: lscr.io/linuxserver/sonarr:latest
    restart: unless-stopped
    ports: ["127.0.0.1:8989:8989"]
  bazarr:
    image: lscr.io/linuxserver/bazarr:latest
    restart: unless-stopped
    ports: ["127.0.0.1:6767:6767"]`,
		installGuide:
			'1. Mount a shared /data volume across download clients and *arr apps so atomic hardlinks work cleanly.\n2. Bind all WebUIs to 127.0.0.1 and expose via Caddy + Authelia.\n3. Add indexers once in Prowlarr and sync automatically to Radarr, Sonarr, Lidarr, and LazyLibrarian.',
		recommendCount: 64,
		visibilityCount: 39,
		loveCount: 74,
		downloadsCount: 2890,
		usedInLabsCount: 48,
		hoursOld: 2,
		items: [
			{ projectId: 'proj_prowlarr', role: 'Indexer Hub' },
			{ projectId: 'proj_sabnzbd', role: 'Usenet Downloader' },
			{ projectId: 'proj_qbittorrent', role: 'BitTorrent Client' },
			{ projectId: 'proj_radarr', role: 'Movie Automation' },
			{ projectId: 'proj_sonarr', role: 'TV Automation' },
			{ projectId: 'proj_lidarr', role: 'Music Automation' },
			{ projectId: 'proj_bazarr', role: 'Subtitles' },
			{ projectId: 'proj_lazylibrarian', role: 'Books & Audiobooks' },
			{ projectId: 'proj_aria2', role: 'HTTP/RPC Engine' },
			{ projectId: 'proj_ariang', role: 'aria2 Web UI' },
			{ projectId: 'proj_slskd', role: 'Soulseek Daemon' },
			{ projectId: 'proj_seerr', role: 'Media Requests' }
		]
	},
	{
		id: 'stack_i2p_private',
		slug: 'i2p-private-p2p-stack',
		name: 'I2P Private Peer-to-Peer Stack',
		purpose: 'Isolated I2P overlay router and anonymous P2P download stack bound strictly to LAN and Tailscale.',
		description:
			'Runs purplei2p/i2pd alongside a dedicated I2P-only qBittorrent instance on an isolated Docker subnet with zero public port forwards.',
		tier: 'community',
		substackId: 'sub_networking',
		createdById: 'user_founder',
		installCompose: `services:
  i2pd:
    image: purplei2p/i2pd:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:4444:4444"
      - "127.0.0.1:7070:7070"`,
		installGuide:
			'Keep i2pd SAM and proxy ports bound to loopback/LAN only, and point an isolated browser profile at :4444.',
		recommendCount: 28,
		visibilityCount: 24,
		loveCount: 33,
		downloadsCount: 710,
		usedInLabsCount: 11,
		hoursOld: 6,
		items: [
			{ projectId: 'proj_i2pd', role: 'I2P Router' },
			{ projectId: 'proj_qbittorrent', role: 'I2P Torrent Client' },
			{ projectId: 'proj_prowlarr', role: 'I2P Indexer Proxy' },
			{ projectId: 'proj_caddy', role: 'TLS Gateway' },
			{ projectId: 'proj_authelia', role: 'SSO Gate' }
		]
	},
	{
		id: 'stack_proxmox_vm_lab',
		slug: 'proxmox-kvm-vm-lab',
		name: 'Proxmox & KVM Virtualization Lab',
		purpose: 'Full bare-metal virtualization and isolated OS sandbox lab with FreeBSD firewalling.',
		description:
			'Combine Proxmox VE or bare QEMU/KVM + virt-manager with OPNsense and FreeBSD VMs for clean network segmentation and OS testing.',
		tier: 'official',
		substackId: 'sub_vms',
		createdById: 'user_kade',
		installCompose: '',
		installGuide:
			'Install Proxmox VE on a multi-NIC x86_64 host (or QEMU/KVM + virt-manager on Linux), create an OPNsense VM for VLAN routing, and connect via Tailscale.',
		recommendCount: 49,
		visibilityCount: 26,
		loveCount: 54,
		downloadsCount: 1680,
		usedInLabsCount: 31,
		hoursOld: 7,
		items: [
			{ projectId: 'proj_proxmox', role: 'Type-1 Hypervisor' },
			{ projectId: 'proj_qemu', role: 'KVM Engine' },
			{ projectId: 'proj_virt_manager', role: 'Desktop VM Console' },
			{ projectId: 'proj_opnsense', role: 'BSD Firewall VM' },
			{ projectId: 'proj_freebsd', role: 'Hardened Unix Guest' },
			{ projectId: 'proj_tailscale', role: 'Management Mesh' }
		]
	},
	{
		id: 'stack_voice_media_studio',
		slug: 'local-voice-media-studio',
		name: 'Local Generative Voice & Media Studio',
		purpose: '100% offline image, video, speech-to-text, and text-to-speech pipeline on local GPUs.',
		description:
			'Pairs ComfyUI for diffusion workflows, whisper.cpp for fast local STT, Kokoro TTS for natural speech, and Ollama + Open WebUI for local chat.',
		tier: 'community',
		substackId: 'sub_voice',
		createdById: 'user_mira',
		installCompose: '',
		installGuide:
			'Run Ollama + Kokoro TTS + whisper.cpp locally (CPU, Apple Silicon, or GPU), and launch ComfyUI on your GPU host.',
		recommendCount: 47,
		visibilityCount: 34,
		loveCount: 58,
		downloadsCount: 1520,
		usedInLabsCount: 24,
		hoursOld: 4,
		items: [
			{ projectId: 'proj_comfyui', role: 'Diffusion Pipelines' },
			{ projectId: 'proj_whisper_cpp', role: 'Local Speech-to-Text' },
			{ projectId: 'proj_kokoro_tts', role: 'Local Text-to-Speech' },
			{ projectId: 'proj_ollama', role: 'Local LLM Runtime' },
			{ projectId: 'proj_open_webui', role: 'Unified Web UI' }
		]
	},
	{
		id: 'stack_selfhosted_paas',
		slug: 'self-hosted-paas-kit',
		name: 'Self-Hosted PaaS & App Hosting Kit',
		purpose: 'Zero-vendor-lock-in Heroku/Vercel replacement running on a cheap VPS or homelab node.',
		description:
			'Deploy SvelteKit, Next.js, Go, and Python apps directly from Git with Coolify, Docker Compose, Postgres, and lightweight Beszel + Uptime Kuma monitoring.',
		tier: 'official',
		substackId: 'sub_devops',
		createdById: 'user_kade',
		installCompose: '',
		installGuide:
			'Provision a 2+ GB RAM Ubuntu/Debian/AlmaLinux host, install Coolify, connect Forgejo/GitHub, and point Beszel + Uptime Kuma at your deployments.',
		recommendCount: 44,
		visibilityCount: 28,
		loveCount: 49,
		downloadsCount: 1790,
		usedInLabsCount: 29,
		hoursOld: 5,
		items: [
			{ projectId: 'proj_coolify', role: 'Git-Push PaaS' },
			{ projectId: 'proj_docker_compose', role: 'Container Orchestration' },
			{ projectId: 'proj_postgresql', role: 'Primary Database' },
			{ projectId: 'proj_caddy', role: 'Automatic TLS' },
			{ projectId: 'proj_beszel', role: 'Host Metrics' },
			{ projectId: 'proj_uptime_kuma', role: 'Uptime Alerts' }
		]
	},
	{
		id: 'stack_mobile_companion',
		slug: 'mobile-homelab-companion',
		name: 'Mobile Homelab Companion Stack',
		purpose: 'Full pocket control plane for managing your Linux desktop and homelab from Android or iOS.',
		description:
			'Combines Tailscale, Termux, Server Box, LocalSend, BlueBubbles, ntfy, and Bitwarden so your phone can SSH, beam files, monitor Docker, and receive instant alerts.',
		tier: 'community',
		substackId: 'sub_utilities',
		createdById: 'user_founder',
		installCompose: '',
		installGuide:
			'Install Tailscale + Server Box + ntfy + Bitwarden + LocalSend on your phone; add Termux on Android for full shell + SFTP server.',
		recommendCount: 42,
		visibilityCount: 29,
		loveCount: 51,
		downloadsCount: 1410,
		usedInLabsCount: 26,
		hoursOld: 3,
		items: [
			{ projectId: 'proj_tailscale', role: 'Mobile VPN Mesh' },
			{ projectId: 'proj_termux', role: 'Android Linux Shell' },
			{ projectId: 'proj_server_box', role: 'Mobile Server Monitor' },
			{ projectId: 'proj_localsend', role: 'LAN File Beam' },
			{ projectId: 'proj_bluebubbles', role: 'iMessage Bridge' },
			{ projectId: 'proj_ntfy', role: 'Push Alerts' },
			{ projectId: 'proj_bitwarden', role: 'Password Vault App' }
		]
	},
	{
		id: 'stack_local_analytics',
		slug: 'local-analytics-sql-stack',
		name: 'Local-First SQL & Analytics Stack',
		purpose: 'Fast zero-cloud data exploration using DuckDB, SQLite, PostgreSQL, and Grafana.',
		description:
			'Crunch Parquet/CSV datasets locally with DuckDB, store app state in SQLite/Postgres, and visualize metrics cleanly in Grafana.',
		tier: 'community',
		substackId: 'sub_databases',
		createdById: 'user_mira',
		installCompose: '',
		installGuide:
			'Install DuckDB and SQLite locally for instant CLI/notebook queries, and run PostgreSQL + Grafana in Docker for persistent dashboards.',
		recommendCount: 34,
		visibilityCount: 20,
		loveCount: 38,
		downloadsCount: 1090,
		usedInLabsCount: 18,
		hoursOld: 10,
		items: [
			{ projectId: 'proj_duckdb', role: 'Local OLAP Engine' },
			{ projectId: 'proj_sqlite', role: 'Embedded SQL Store' },
			{ projectId: 'proj_postgresql', role: 'Relational Server' },
			{ projectId: 'proj_grafana', role: 'SQL Dashboards' },
			{ projectId: 'proj_it_tools', role: 'JSON/SQL Utilities' }
		]
	},
	{
		id: 'stack_clean_desktop',
		slug: 'clean-desktop-media-kit',
		name: 'De-Enshittified Daily Desktop Kit',
		purpose: 'Ad-free, local-first daily driver apps for browsing, music, learning, and file sharing.',
		description:
			'Replaces bloated SaaS apps with LibreWolf, Brave, Redlib, Feishin (for Navidrome), Anki, Obsidian, and LocalSend.',
		tier: 'community',
		substackId: 'sub_browsers',
		createdById: 'user_vex',
		installCompose: '',
		installGuide:
			'Install the desktop packages via yay/brew and point Feishin + Redlib at your self-hosted homelab endpoints.',
		recommendCount: 41,
		visibilityCount: 27,
		loveCount: 48,
		downloadsCount: 1320,
		usedInLabsCount: 22,
		hoursOld: 8,
		items: [
			{ projectId: 'proj_librewolf', role: 'Hardened Browser' },
			{ projectId: 'proj_brave', role: 'Chromium Browser' },
			{ projectId: 'proj_redlib', role: 'Private Reddit' },
			{ projectId: 'proj_feishin', role: 'Self-Hosted Music App' },
			{ projectId: 'proj_anki', role: 'Spaced Repetition' },
			{ projectId: 'proj_obsidian', role: 'Local Markdown Notes' },
			{ projectId: 'proj_localsend', role: 'Instant File Share' }
		]
	}
];

const EXPANSION_ALT_PAIRS = [
	{
		id: 'ghostty_kitty',
		a: 'proj_ghostty',
		b: 'proj_kitty',
		reasonAtoB: 'Mature kittens ecosystem, remote control protocol, and cross-platform consistency',
		reasonBtoA: 'Native platform UI (SwiftUI/GTK4) written in Zig with zero-config defaults',
		upvotes: 44
	},
	{
		id: 'ghostty_foot',
		a: 'proj_ghostty',
		b: 'proj_foot',
		reasonAtoB: 'Pure C Wayland-only terminal with under 15 MB RAM and instant server mode',
		reasonBtoA: 'GPU-accelerated Zig terminal with native macOS + Linux GTK4 UI',
		upvotes: 29
	},
	{
		id: 'zed_neovim',
		a: 'proj_zed',
		b: 'proj_neovim',
		reasonAtoB: 'Works over SSH/tmux in any terminal with infinite Lua customization',
		reasonBtoA: 'GPU-accelerated Rust GUI with out-of-the-box LSP, multiplayer, and AI panels',
		upvotes: 41
	},
	{
		id: 'zed_micro',
		a: 'proj_zed',
		b: 'proj_micro',
		reasonAtoB: 'Instant single-binary terminal editor with standard desktop shortcuts over SSH',
		reasonBtoA: 'Full GPU-accelerated desktop IDE with Tree-sitter, LSP, and agent workflows',
		upvotes: 24
	},
	{
		id: 'pihole_adguard',
		a: 'proj_pihole',
		b: 'proj_adguard_home',
		reasonAtoB: 'Single Go binary with built-in DoH/DoT/DoQ encryption and per-client rules',
		reasonBtoA: 'Huge community ecosystem, mature gravity list tooling, and deep DNS stats',
		upvotes: 47
	},
	{
		id: 'wireguard_tailscale',
		a: 'proj_wireguard',
		b: 'proj_tailscale',
		reasonAtoB: 'Zero-config NAT traversal, MagicDNS, ACLs, and Tailscale SSH built on top of WireGuard',
		reasonBtoA: '100% self-contained kernel VPN with zero coordination server dependency',
		upvotes: 52
	},
	{
		id: 'forgejo_gitea',
		a: 'proj_forgejo',
		b: 'proj_gitea',
		reasonAtoB: 'Original Go Git forge with commercial enterprise ecosystem and wide plugin docs',
		reasonBtoA: 'Strictly community-governed, non-profit soft/hard fork with zero corporate lock-in',
		upvotes: 38
	},
	{
		id: 'proxmox_qemu',
		a: 'proj_proxmox',
		b: 'proj_qemu',
		reasonAtoB: 'Run VMs directly on your Linux workstation without dedicating a bare-metal host',
		reasonBtoA: 'Full bare-metal web UI with ZFS snapshots, LXC containers, and cluster HA',
		upvotes: 35
	},
	{
		id: 'orbstack_podman',
		a: 'proj_orbstack',
		b: 'proj_podman',
		reasonAtoB: 'Open-source, rootless OCI engine running natively on Linux, macOS, and Windows',
		reasonBtoA: 'Purpose-built for macOS Apple Silicon with sub-2s startup and tiny battery drain',
		upvotes: 30
	},
	{
		id: 'vllm_ollama',
		a: 'proj_vllm',
		b: 'proj_ollama',
		reasonAtoB: 'Zero-friction desktop/laptop CLI and GGUF model pulls across CPU, Metal, and Vulkan',
		reasonBtoA: 'Continuous batching and PagedAttention for high-concurrency multi-GPU serving',
		upvotes: 37
	},
	{
		id: 'duckdb_sqlite',
		a: 'proj_duckdb',
		b: 'proj_sqlite',
		reasonAtoB: 'Row-oriented transactional OLTP database ideal for web apps, WAL, and FTS5 search',
		reasonBtoA: 'Columnar vectorized OLAP engine built for crunching Parquet/CSV analytics fast',
		upvotes: 40
	},
	{
		id: 'sqlite_postgres',
		a: 'proj_sqlite',
		b: 'proj_postgresql',
		reasonAtoB: 'Multi-writer concurrent server with pgvector, JSONB indexing, and extensions',
		reasonBtoA: 'Zero-daemon single-file database that runs anywhere with negligible RAM',
		upvotes: 43
	},
	{
		id: 'librewolf_brave',
		a: 'proj_librewolf',
		b: 'proj_brave',
		reasonAtoB: 'Chromium web-app compatibility, mobile apps, and built-in Rust ad shields',
		reasonBtoA: 'Independent Gecko engine with zero crypto features and strict privacy defaults',
		upvotes: 36
	},
	{
		id: 'bitwarden_vaultwarden',
		a: 'proj_bitwarden',
		b: 'proj_vaultwarden',
		reasonAtoB: 'Lightweight Rust self-hosted server (~30 MB RAM) compatible with all Bitwarden clients',
		reasonBtoA: 'Official audited clients and enterprise server from the Bitwarden team',
		upvotes: 45
	},
	{
		id: 'aria2_qbittorrent',
		a: 'proj_aria2',
		b: 'proj_qbittorrent',
		reasonAtoB: 'Full-featured BitTorrent client with RSS rules, tracker controls, and I2P mode',
		reasonBtoA: 'Ultra-light multi-protocol HTTP/FTP/Metalink/torrent engine with JSON-RPC',
		upvotes: 27
	},
	{
		id: 'radarr_sonarr',
		a: 'proj_radarr',
		b: 'proj_sonarr',
		reasonAtoB: 'Purpose-built for episodic TV series calendars and season packs',
		reasonBtoA: 'Purpose-built for movie collections, custom formats, and 4K/HDR upgrades',
		upvotes: 23
	},
	{
		id: 'navidrome_feishin',
		a: 'proj_navidrome',
		b: 'proj_feishin',
		reasonAtoB: 'Polished native desktop player UI with lyrics and gapless playback',
		reasonBtoA: 'Ultra-light Go music backend serving Subsonic API to Feishin and mobile apps',
		upvotes: 25
	},
	{
		id: 'localsend_syncthing',
		a: 'proj_localsend',
		b: 'proj_syncthing',
		reasonAtoB: 'Continuous background folder sync across devices over LAN and Tailscale',
		reasonBtoA: 'One-tap ad-hoc file beaming (AirDrop-style) with zero folder setup',
		upvotes: 34
	}
];

export async function seedExpansion(db: LibSQLDatabase<typeof schema>) {
	const now = new Date();
	const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000);

	// 1. Insert expansion tools
	for (const p of EXPANSION_PROJECTS) {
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
				feedSource: p.feedSource ?? 'people',
				sourceOrigin: p.feedSource === 'ai' ? 'github' : 'community',
				submittedById: p.feedSource === 'ai' ? null : (p.submittedById ?? 'user_founder'),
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

		if (p.inOsloStack) {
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
				.onConflictDoNothing();
		}
	}

	// 2. Insert expansion Stacks + their ordered components
	let stackItemLinks = 0;
	for (const s of EXPANSION_STACKS) {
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
				installCompose: s.installCompose || null,
				installGuide: s.installGuide || null,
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
			stackItemLinks += 1;
		}
	}

	// Also link Stephen's Download Stack to @oslo's My Stack
	await db
		.insert(userStackEntries)
		.values({
			id: 'ust_oslo_stack_download_hub',
			userId: 'user_founder',
			stackId: 'stack_download_hub',
			usageStatus: 'running',
			createdAt: hoursAgo(2),
			updatedAt: hoursAgo(2)
		})
		.onConflictDoNothing();

	// 3. Bidirectional Alternatives
	for (const pair of EXPANSION_ALT_PAIRS) {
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

	// 4. Real Fork Lineage
	const forkEntries = [
		{
			id: 'fork_forgejo_gitea',
			upstreamProjectId: 'proj_gitea',
			forkProjectId: 'proj_forgejo',
			forkType: 'hard_fork' as const,
			summary: 'Community-governed hard fork focused on non-profit stewardship and federation.'
		}
	];
	for (const f of forkEntries) {
		await db
			.insert(projectForks)
			.values({
				...f,
				createdAt: now
			})
			.onConflictDoNothing();
	}

	return {
		projects: EXPANSION_PROJECTS.length,
		stacks: EXPANSION_STACKS.length,
		stackItemLinks,
		altEdges: EXPANSION_ALT_PAIRS.length * 2
	};
}
