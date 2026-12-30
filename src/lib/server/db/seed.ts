import { db } from './index';
import {
	user,
	substacks,
	projects,
	projectAlternatives,
	projectForks,
	stacks,
	stackItems,
	userStackEntries,
	comments
} from './schema';
import { seedCategoryBrowsers } from './seed-cat-browsers';
import { seedCategoryTerminals } from './seed-cat-terminals';
import { seedExpansion } from './seed-expansion';
import { seedLivingEcosystem } from './seed-ecosystem';
import { seedSystemInventory } from './seed-system-inventory';
import { seedWave3 } from './seed-wave3';

const now = new Date();
const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000);

async function seed() {
	console.log('Seeding Stacks database...');

	// Community Builders ("Public Stacks")
	const seedUsers = [
		{
			id: 'user_founder',
			name: 'Stephen',
			username: 'oslo',
			email: 'hello@stacksapp.dev',
			emailVerified: true,
			image: '/avatars/oslo.jpg',
			bio: 'Building Stacks. Self-hosted homelab, Omarchy Linux, local AI agents, and custom control planes.',
			hardwareProfile: JSON.stringify({
				os: 'Omarchy (Arch Linux)',
				compositor: 'Hyprland / Wayland',
				hosts: ['Acer Laptop', 'Synology DS218+ NAS', 'Oracle ARM VM']
			}),
			stackVisibility: 'public' as const,
			role: 'admin' as const,
			trustScore: 100
		},
		{
			id: 'user_mira',
			name: 'Mira Chen',
			username: 'mira',
			email: 'mira@stacksapp.dev',
			emailVerified: true,
			image: '/avatars/mira.jpg',
			bio: 'Local inference tinkerer & Wayland purist. Running quantized LLMs across a 3-node home cluster.',
			hardwareProfile: JSON.stringify({
				os: 'CachyOS',
				gpu: 'RTX 4090 + Mac Studio M2',
				focus: 'Local AI & Rust CLI tools'
			}),
			stackVisibility: 'public' as const,
			role: 'user' as const,
			trustScore: 64
		},
		{
			id: 'user_kade',
			name: 'Kade Mercer',
			username: 'kade',
			email: 'kade@stacksapp.dev',
			emailVerified: true,
			image: '/avatars/kade.jpg',
			bio: 'Self-hosting everything since 2019. Zero-bloat Docker stacks, WireGuard meshes, and automated media.',
			hardwareProfile: JSON.stringify({
				os: 'Debian 12',
				hosts: ['Mini PC N100', 'Unraid 48TB'],
				network: 'Tailscale + Caddy'
			}),
			stackVisibility: 'public' as const,
			role: 'user' as const,
			trustScore: 52
		},
		{
			id: 'user_vex',
			name: 'Vex',
			username: 'vex',
			email: 'vex@stacksapp.dev',
			emailVerified: true,
			image: '/avatars/vex.jpg',
			bio: 'Security researcher, reverse engineering nerd, and allergic to Electron apps.',
			hardwareProfile: JSON.stringify({
				os: 'Arch Linux',
				wm: 'Hyprland',
				laptop: 'ThinkPad X1 Carbon'
			}),
			stackVisibility: 'public' as const,
			role: 'user' as const,
			trustScore: 47
		}
	];

	for (const u of seedUsers) {
		await db
			.insert(user)
			.values({
				...u,
				createdAt: hoursAgo(72),
				updatedAt: now
			})
			.onConflictDoUpdate({
				target: user.id,
				set: { image: u.image }
			});
	}

	const seedSubstacks = [
		// AI & Intelligence
		{
			id: 'sub_ai_models',
			slug: 'ai-models',
			name: 'AI / SI Models',
			description: 'Open-weights LLMs, vision/multimodal models, fine-tuning, and synthetic intelligence.'
		},
		{
			id: 'sub_agents',
			slug: 'agents',
			name: 'Agents & MCP',
			description: 'Autonomous coding agents, local orchestrators, and Model Context Protocol servers.'
		},
		{
			id: 'sub_local_inference',
			slug: 'local-inference',
			name: 'Local Inference & RAG',
			description: 'Model runners, quantization engines, embeddings, vector stores, and local RAG pipelines.'
		},
		{
			id: 'sub_voice',
			slug: 'voice-media',
			name: 'Voice, 3D & Media AI',
			description: 'Local STT/TTS, voice cloning, spatial 3D interfaces, and generative media pipelines.'
		},
		// Systems & Infrastructure
		{
			id: 'sub_homelab',
			slug: 'homelab',
			name: 'Homelabs',
			description: 'Reverse proxies, SSO, self-hosted dashboards, and personal server infrastructure.'
		},
		{
			id: 'sub_distros',
			slug: 'linux-distros',
			name: 'Linux Distros',
			description: 'DistroWatch-ranked discovery and real-world comparisons of Linux distributions.'
		},
		{
			id: 'sub_networking',
			slug: 'networking',
			name: 'Networking',
			description: 'Mesh VPNs, DNS blockers, firewalls, IDS/IPS, routers, and zero-trust tunneling.'
		},
		{
			id: 'sub_security',
			slug: 'security',
			name: 'Security & RE',
			description: 'Password managers, encryption, sandboxing, auditing, and reverse engineering tools.'
		},
		{
			id: 'sub_containers',
			slug: 'containers',
			name: 'Containers',
			description: 'Docker, Podman, OCI runtimes, container UIs, log viewers, and Compose orchestration.'
		},
		{
			id: 'sub_vms',
			slug: 'virtual-machines',
			name: 'Virtual Machines',
			description: 'QEMU/KVM, virt-manager, Proxmox, microVMs, hypervisors, and VM management.'
		},
		{
			id: 'sub_monitoring',
			slug: 'monitoring',
			name: 'Monitoring & Ops',
			description: 'Lightweight host metrics, uptime trackers, log viewers, and alerting.'
		},
		{
			id: 'sub_storage',
			slug: 'storage-backups',
			name: 'Storage & Backups',
			description: 'Encrypted backups, file sync, NAS filesystems, object storage, and archival tools.'
		},
		// Developer & Desktop
		{
			id: 'sub_editors',
			slug: 'text-editors',
			name: 'Text Editors',
			description: 'Fast native code editors, IDEs, modal and non-modal text editors.'
		},
		{
			id: 'sub_terminals',
			slug: 'terminals',
			name: 'Terminals',
			description: 'GPU-accelerated terminal emulators, shells, multiplexers, and prompt engines.'
		},
		{
			id: 'sub_linux',
			slug: 'desktop-linux',
			name: 'Desktop Linux',
			description: 'Wayland compositors, window managers, bars, launchers, and desktop shells.'
		},
		{
			id: 'sub_tiny',
			slug: 'tiny-tools',
			name: 'CLI & Tiny Engines',
			description: 'Single-binary Rust/Go/Zig tools and zero-bloat replacements for heavy apps.'
		},
		{
			id: 'sub_devops',
			slug: 'devops-git',
			name: 'DevOps & Git',
			description: 'Self-hosted Git forges, CI/CD runners, build systems, and deployment helpers.'
		},
		{
			id: 'sub_databases',
			slug: 'databases',
			name: 'Databases & APIs',
			description: 'Embedded SQL engines, Postgres tooling, API clients, and schema migrations.'
		},
		{
			id: 'sub_browsers',
			slug: 'browsers',
			name: 'Browsers & Web',
			description: 'Privacy-first browsers, headless web engines, extensions, and local web tools.'
		},
		// Tools, Utilities & Media
		{
			id: 'sub_tools',
			slug: 'tools',
			name: 'Tools',
			description: 'High-leverage everyday software, workflows, and developer productivity tools.'
		},
		{
			id: 'sub_utilities',
			slug: 'utilities',
			name: 'Utilities',
			description: 'System utilities, screenshot/capture tools, clipboard managers, and file utilities.'
		},
		{
			id: 'sub_media',
			slug: 'media-streaming',
			name: 'Media & Streaming',
			description: 'Self-hosted media servers, audiobook/music players, photo libraries, and *arr stacks.'
		},
		{
			id: 'sub_knowledge',
			slug: 'knowledge-notes',
			name: 'Knowledge & Notes',
			description: 'Local-first wikis, markdown note apps, bookmarks, RSS readers, and document OCR.'
		},
		{
			id: 'sub_automation',
			slug: 'automation',
			name: 'Smart Home & Automation',
			description: 'Home Assistant, MQTT, local voice control, workflow triggers, and IoT.'
		},
		{
			id: 'sub_crypto',
			slug: 'crypto-tools',
			name: 'Crypto Tools & Nodes',
			description: 'Actual software only: self-hosted nodes, wallets, privacy tooling, and dev libraries.'
		}
	];

	for (const sub of seedSubstacks) {
		await db
			.insert(substacks)
			.values({
				...sub,
				isOfficial: true,
				createdById: 'user_founder',
				createdAt: hoursAgo(72)
			})
			.onConflictDoUpdate({
				target: substacks.id,
				set: {
					name: sub.name,
					description: sub.description
				}
			});
	}

	const seedProjects = [
		{
			id: 'proj_caddy',
			slug: 'caddy',
			name: 'Caddy',
			tagline: 'Fast, automatic-HTTPS reverse proxy with a dead-simple Caddyfile syntax.',
			description:
				'Caddy is a single-binary web server and reverse proxy written in Go with automatic TLS certificates, HTTP/3 support, and minimal configuration overhead. Ideal for homelabs and self-hosted stacks.',
			sourceUrl: 'https://github.com/caddyserver/caddy',
			homepageUrl: 'https://caddyserver.com',
			creatorName: 'Caddy Server',
			creatorUrl: 'https://github.com/caddyserver',
			feedSource: 'people' as const,
			substackId: 'sub_homelab',
			submittedById: 'user_founder',
			license: 'Apache-2.0',
			tags: JSON.stringify(['reverse-proxy', 'tls', 'self-hosted', 'go']),
			platforms: JSON.stringify(['linux', 'macos', 'windows', 'docker']),
			hardwareNotes: 'Runs on anything (under 30 MB RAM idle).',
			installEasy: 'docker run -d --name caddy -p 80:80 -p 443:443 caddy:2-alpine',
			installRecommended:
				'services:\n  caddy:\n    image: caddy:2.9-alpine\n    restart: unless-stopped\n    ports:\n      - "80:80"\n      - "443:443"\n    volumes:\n      - ./Caddyfile:/etc/caddy/Caddyfile:ro\n      - caddy_data:/data\n      - caddy_config:/config',
			installSecure:
				'services:\n  caddy:\n    image: caddy:2.9-alpine\n    restart: unless-stopped\n    read_only: true\n    cap_drop:\n      - ALL\n    cap_add:\n      - NET_BIND_SERVICE\n    ports:\n      - "127.0.0.1:4443:4443"\n    volumes:\n      - ./Caddyfile:/etc/caddy/Caddyfile:ro\n      - caddy_data:/data\n      - caddy_config:/config',
			recommendCount: 18,
			visibilityCount: 7,
			loveCount: 24,
			commentCount: 2,
			createdAt: hoursAgo(20)
		},
		{
			id: 'proj_traefik',
			slug: 'traefik',
			name: 'Traefik',
			tagline: 'Cloud-native reverse proxy that auto-discovers Docker labels and services.',
			description:
				'Traefik watches Docker containers, Kubernetes, and file providers to dynamically configure routes, middlewares, and TLS certificates without manual reloads.',
			sourceUrl: 'https://github.com/traefik/traefik',
			homepageUrl: 'https://traefik.io',
			creatorName: 'Traefik Labs',
			creatorUrl: 'https://github.com/traefik',
			feedSource: 'people' as const,
			substackId: 'sub_homelab',
			submittedById: 'user_kade',
			license: 'MIT',
			tags: JSON.stringify(['reverse-proxy', 'docker', 'go', 'self-hosted']),
			platforms: JSON.stringify(['linux', 'docker']),
			hardwareNotes: 'Low RAM (~50 MB). Great if you prefer Docker label routing.',
			installRecommended: 'docker pull traefik:v3.3',
			recommendCount: 11,
			visibilityCount: 5,
			loveCount: 10,
			commentCount: 0,
			createdAt: hoursAgo(32)
		},
		{
			id: 'proj_authelia',
			slug: 'authelia',
			name: 'Authelia',
			tagline: 'Lightweight open-source SSO and 2FA portal that pairs cleanly with Caddy and Nginx.',
			description:
				'Authelia adds TOTP, WebAuthn/passkeys, and forward-auth protection in front of your self-hosted services without enterprise bloat.',
			sourceUrl: 'https://github.com/authelia/authelia',
			homepageUrl: 'https://www.authelia.com',
			creatorName: 'Authelia Team',
			creatorUrl: 'https://github.com/authelia',
			feedSource: 'people' as const,
			substackId: 'sub_homelab',
			submittedById: 'user_vex',
			license: 'Apache-2.0',
			tags: JSON.stringify(['sso', 'security', 'self-hosted', 'passkeys']),
			platforms: JSON.stringify(['linux', 'docker']),
			hardwareNotes: 'Low RAM footprint (~40 MB). Great for NAS or micro VMs.',
			installRecommended:
				'services:\n  authelia:\n    image: authelia/authelia:4\n    restart: unless-stopped\n    volumes:\n      - ./config:/config',
			installSecure:
				'# Bind only to internal reverse proxy network; store secrets as mounted files.\n# See https://www.authelia.com/configuration/methods/secrets/',
			recommendCount: 14,
			visibilityCount: 9,
			loveCount: 16,
			commentCount: 1,
			createdAt: hoursAgo(18)
		},
		{
			id: 'proj_authentik',
			slug: 'authentik',
			name: 'authentik',
			tagline: 'Full-featured open-source Identity Provider with a web admin UI and visual flows.',
			description:
				'A flexible identity provider supporting OIDC, SAML, LDAP, and proxy auth with a rich web interface for teams and larger homelabs.',
			sourceUrl: 'https://github.com/goauthentik/authentik',
			homepageUrl: 'https://goauthentik.io',
			creatorName: 'goauthentik',
			creatorUrl: 'https://github.com/goauthentik',
			feedSource: 'people' as const,
			substackId: 'sub_homelab',
			submittedById: 'user_kade',
			license: 'MIT',
			tags: JSON.stringify(['sso', 'oidc', 'identity', 'self-hosted']),
			platforms: JSON.stringify(['linux', 'docker']),
			hardwareNotes: 'Heavier than Authelia (~1-2 GB RAM with Postgres + Redis).',
			installManual: 'Follow the official Docker Compose guide at https://docs.goauthentik.io/',
			recommendCount: 10,
			visibilityCount: 6,
			loveCount: 12,
			commentCount: 0,
			createdAt: hoursAgo(40)
		},
		{
			id: 'proj_omarchy',
			slug: 'omarchy',
			name: 'Omarchy',
			tagline: 'Opinionated, fast Arch + Hyprland desktop setup built for developers who hate bloat.',
			description:
				'An Arch Linux + Hyprland desktop environment with cohesive theming, sensible defaults, and keyboard-first workflows out of the box.',
			sourceUrl: 'https://github.com/basecamp/omarchy',
			homepageUrl: 'https://omarchy.org',
			creatorName: 'Omarchy Contributors',
			creatorUrl: 'https://github.com/basecamp/omarchy',
			feedSource: 'people' as const,
			substackId: 'sub_distros',
			submittedById: 'user_founder',
			license: 'MIT',
			tags: JSON.stringify(['arch', 'hyprland', 'wayland', 'distro']),
			platforms: JSON.stringify(['linux']),
			hardwareNotes: 'x86_64 Linux workstation/laptop with Wayland GPU support.',
			installManual: 'Follow the official installer guide on the upstream repository.',
			recommendCount: 22,
			visibilityCount: 19,
			loveCount: 31,
			commentCount: 1,
			createdAt: hoursAgo(6)
		},
		{
			id: 'proj_cachyos',
			slug: 'cachyos',
			name: 'CachyOS',
			tagline: 'Arch-based Linux distro tuned for responsiveness with optimized kernels and packages.',
			description:
				'CachyOS ships x86-64-v3/v4 optimized Arch packages and a tuned scheduler kernel for snappy desktop and workstation performance.',
			sourceUrl: 'https://github.com/CachyOS',
			homepageUrl: 'https://cachyos.org',
			creatorName: 'CachyOS Team',
			creatorUrl: 'https://github.com/CachyOS',
			feedSource: 'people' as const,
			sourceOrigin: 'distrowatch',
			externalRank: 1,
			externalScore: 3420,
			substackId: 'sub_distros',
			submittedById: 'user_mira',
			license: 'GPL-3.0',
			tags: JSON.stringify(['arch', 'distro', 'kernel', 'distrowatch']),
			platforms: JSON.stringify(['linux']),
			hardwareNotes: 'Best on modern CPUs supporting x86-64-v3 or v4.',
			installManual: 'Download the ISO from https://cachyos.org/download/ and verify SHA256.',
			recommendCount: 15,
			visibilityCount: 12,
			loveCount: 18,
			commentCount: 0,
			createdAt: hoursAgo(14)
		},
		{
			id: 'proj_mint',
			slug: 'linux-mint',
			name: 'Linux Mint',
			tagline: 'Rock-solid Ubuntu/Debian desktop distro that just works out of the box.',
			description:
				'Linux Mint focuses on desktop polish, predictable updates, and zero telemetry, making it a perennial top DistroWatch favorite.',
			sourceUrl: 'https://github.com/linuxmint',
			homepageUrl: 'https://linuxmint.com',
			creatorName: 'Linux Mint Team',
			creatorUrl: 'https://github.com/linuxmint',
			feedSource: 'ai' as const,
			sourceOrigin: 'distrowatch',
			externalRank: 2,
			externalScore: 2890,
			substackId: 'sub_distros',
			submittedById: null,
			license: 'GPL-3.0',
			tags: JSON.stringify(['debian', 'distro', 'desktop', 'distrowatch']),
			platforms: JSON.stringify(['linux']),
			hardwareNotes: 'Runs smoothly on almost any x86_64 PC or laptop (2 GB+ RAM).',
			installManual: 'Download ISO from https://linuxmint.com/download.php and verify GPG signature.',
			recommendCount: 20,
			visibilityCount: 8,
			loveCount: 22,
			commentCount: 0,
			createdAt: hoursAgo(26)
		},
		{
			id: 'proj_llamacpp',
			slug: 'llama-cpp',
			name: 'llama.cpp',
			tagline: 'Fast C/C++ LLM inference engine that runs quantized models across almost any hardware.',
			description:
				'Pure C/C++ local LLM inference engine with GGUF quantization, OpenAI-compatible server, and backends for CUDA, Vulkan, Metal, SYCL, and CPU.',
			sourceUrl: 'https://github.com/ggml-org/llama.cpp',
			homepageUrl: 'https://github.com/ggml-org/llama.cpp',
			creatorName: 'ggml-org',
			creatorUrl: 'https://github.com/ggml-org',
			feedSource: 'people' as const,
			substackId: 'sub_agents',
			submittedById: 'user_mira',
			license: 'MIT',
			tags: JSON.stringify(['local-ai', 'inference', 'cpp', 'gguf']),
			platforms: JSON.stringify(['linux', 'macos', 'windows', 'docker']),
			hardwareNotes: 'Runs on CPU, NVIDIA, AMD, Intel Arc (Vulkan/SYCL), and Apple Silicon.',
			installRecommended: 'cmake -B build && cmake --build build --config Release -j',
			recommendCount: 27,
			visibilityCount: 16,
			loveCount: 34,
			commentCount: 1,
			createdAt: hoursAgo(4)
		},
		{
			id: 'proj_exo',
			slug: 'exo',
			name: 'exo',
			tagline: 'Run your own AI cluster at home by pooling GPUs and RAM across existing devices.',
			description:
				'Peer-to-peer distributed inference engine that splits large models across laptops, desktops, and SBCs on your local network.',
			sourceUrl: 'https://github.com/exo-explore/exo',
			homepageUrl: 'https://github.com/exo-explore/exo',
			creatorName: 'exo labs',
			creatorUrl: 'https://github.com/exo-explore',
			feedSource: 'ai' as const,
			substackId: 'sub_agents',
			submittedById: null,
			license: 'Apache-2.0',
			tags: JSON.stringify(['local-ai', 'cluster', 'inference', 'python']),
			platforms: JSON.stringify(['linux', 'macos']),
			hardwareNotes: 'Works across mixed Apple Silicon, NVIDIA, AMD, and CPU nodes.',
			installManual: 'git clone https://github.com/exo-explore/exo && cd exo && pip install -e .',
			recommendCount: 12,
			visibilityCount: 21,
			loveCount: 15,
			commentCount: 1,
			createdAt: hoursAgo(2)
		},
		{
			id: 'proj_beszel',
			slug: 'beszel',
			name: 'Beszel',
			tagline: 'Lightweight server and Docker monitoring hub with historical stats and zero Prometheus pain.',
			description:
				'A single-binary hub + tiny Go agent for tracking CPU, RAM, disk, temperature, and container usage across all your homelab hosts.',
			sourceUrl: 'https://github.com/henrygd/beszel',
			homepageUrl: 'https://beszel.dev',
			creatorName: 'henrygd',
			creatorUrl: 'https://github.com/henrygd',
			feedSource: 'ai' as const,
			substackId: 'sub_tiny',
			submittedById: null,
			license: 'MIT',
			tags: JSON.stringify(['monitoring', 'docker', 'tiny-engine', 'go']),
			platforms: JSON.stringify(['linux', 'docker']),
			hardwareNotes: 'Agent uses < 15 MB RAM. Ideal for Synology NAS and micro VMs.',
			installEasy:
				'docker run -d --name beszel -p 8090:8090 -v beszel_data:/beszel_data henrygd/beszel:latest',
			installRecommended:
				'services:\n  beszel:\n    image: henrygd/beszel:latest\n    restart: unless-stopped\n    ports:\n      - "127.0.0.1:8090:8090"\n    volumes:\n      - beszel_data:/beszel_data',
			recommendCount: 19,
			visibilityCount: 14,
			loveCount: 20,
			commentCount: 1,
			createdAt: hoursAgo(9)
		}
	];

	for (const proj of seedProjects) {
		await db
			.insert(projects)
			.values({
				...proj,
				updatedAt: now
			})
			.onConflictDoNothing();
	}

	const seedAlts = [
		{
			id: 'alt_caddy_traefik',
			projectId: 'proj_caddy',
			alternativeProjectId: 'proj_traefik',
			reason: 'Better if you prefer dynamic Docker label routing over a static Caddyfile.',
			submittedById: 'user_founder',
			upvotes: 6
		},
		{
			id: 'alt_traefik_caddy',
			projectId: 'proj_traefik',
			alternativeProjectId: 'proj_caddy',
			reason: 'Much simpler config syntax and lower memory usage for small homelabs.',
			submittedById: 'user_founder',
			upvotes: 9
		},
		{
			id: 'alt_authelia_authentik',
			projectId: 'proj_authelia',
			alternativeProjectId: 'proj_authentik',
			reason: 'Full web admin UI and visual OIDC/SAML flows if you have 1-2 GB RAM to spare.',
			submittedById: 'user_founder',
			upvotes: 5
		},
		{
			id: 'alt_authentik_authelia',
			projectId: 'proj_authentik',
			alternativeProjectId: 'proj_authelia',
			reason: 'Runs in ~40 MB RAM with flat YAML config; ideal for NAS or micro VMs.',
			submittedById: 'user_founder',
			upvotes: 8
		},
		{
			id: 'alt_omarchy_cachyos',
			projectId: 'proj_omarchy',
			alternativeProjectId: 'proj_cachyos',
			reason: 'Choice of desktop environments plus x86-64-v3/v4 optimized Arch packages.',
			submittedById: 'user_founder',
			upvotes: 7
		},
		{
			id: 'alt_llamacpp_exo',
			projectId: 'proj_llamacpp',
			alternativeProjectId: 'proj_exo',
			reason: 'Pools multiple LAN machines into a single distributed inference cluster.',
			submittedById: 'user_founder',
			upvotes: 6
		}
	];

	for (const alt of seedAlts) {
		await db
			.insert(projectAlternatives)
			.values({ ...alt, createdAt: hoursAgo(24) })
			.onConflictDoNothing();
	}

	await db
		.insert(projectForks)
		.values({
			id: 'fork_cachy_omarchy',
			upstreamProjectId: 'proj_cachyos',
			forkProjectId: 'proj_omarchy',
			forkType: 'variant',
			summary:
				'Opinionated Arch + Hyprland developer workstation variant focused on cohesive theming and keyboard speed.',
			createdAt: hoursAgo(24)
		})
		.onConflictDoNothing();

	const seedStacks = [
		{
			id: 'stack_selfhost_baseline',
			slug: 'secure-self-hosting-baseline',
			name: 'Secure Self-Hosting Baseline',
			purpose:
				'Expose internal homelab services safely with automatic TLS, SSO/2FA, and lightweight host monitoring.',
			description:
				'A minimal, battle-tested foundation that runs comfortably on a Synology NAS or 1 GB RAM VPS without heavy enterprise overhead.',
			tier: 'official' as const,
			substackId: 'sub_homelab',
			createdById: 'user_founder',
			hardwareNotes: 'Runs on any x86_64 or ARM64 host with >= 512 MB RAM.',
			installCompose:
				'services:\n  caddy:\n    image: caddy:2.9-alpine\n    restart: unless-stopped\n    ports:\n      - "80:80"\n      - "443:443"\n    volumes:\n      - ./Caddyfile:/etc/caddy/Caddyfile:ro\n      - caddy_data:/data\n  authelia:\n    image: authelia/authelia:4\n    restart: unless-stopped\n    volumes:\n      - ./authelia:/config\n  beszel:\n    image: henrygd/beszel:latest\n    restart: unless-stopped\n    ports:\n      - "127.0.0.1:8090:8090"\n    volumes:\n      - beszel_data:/beszel_data\nvolumes:\n  caddy_data:\n  beszel_data:',
			installGuide:
				'1. Deploy Caddy for automatic HTTPS.\n2. Wire Authelia forward_auth for SSO + TOTP.\n3. Add Beszel hub + agents for lightweight visibility.',
			recommendCount: 28,
			visibilityCount: 24,
			loveCount: 34,
			usedInLabsCount: 14,
			downloadsCount: 412,
			createdAt: hoursAgo(8),
			updatedAt: hoursAgo(2)
		},
		{
			id: 'stack_local_ai_rig',
			slug: 'local-ai-agent-rig',
			name: 'Local AI & Coding Agent Rig',
			purpose: 'Run quantized local models and multi-node inference with zero cloud API bills.',
			description:
				'Combines llama.cpp for single-node speed with exo for pooling spare laptops and GPUs across your LAN.',
			tier: 'official' as const,
			substackId: 'sub_agents',
			createdById: 'user_mira',
			hardwareNotes: '16 GB+ RAM recommended; supports NVIDIA, AMD, Intel Arc, and Apple Silicon.',
			installGuide:
				'1. Build llama.cpp with Vulkan/CUDA/Metal.\n2. Add exo across secondary LAN machines.\n3. Point your coding agent to the OpenAI-compatible endpoint.',
			recommendCount: 36,
			visibilityCount: 31,
			loveCount: 48,
			usedInLabsCount: 22,
			downloadsCount: 890,
			createdAt: hoursAgo(24 * 4),
			updatedAt: hoursAgo(24 * 3)
		},
		{
			id: 'stack_wayland_dev',
			slug: 'zero-bloat-wayland-workstation',
			name: 'Zero-Bloat Wayland Workstation',
			purpose: 'Keyboard-first Arch + Hyprland developer environment tuned for instant responsiveness.',
			description:
				'Built around Omarchy and CachyOS kernel optimizations for developers who want zero desktop friction.',
			tier: 'community' as const,
			substackId: 'sub_linux',
			createdById: 'user_vex',
			hardwareNotes: 'Any modern x86_64 laptop or desktop with Wayland GPU support.',
			installGuide:
				'1. Start from Omarchy or CachyOS base.\n2. Enable Hyprland keybind profiles.\n3. Layer lightweight CLI utilities.',
			recommendCount: 19,
			visibilityCount: 15,
			loveCount: 27,
			usedInLabsCount: 9,
			downloadsCount: 325,
			createdAt: hoursAgo(24 * 11),
			updatedAt: hoursAgo(24 * 10)
		},
		{
			id: 'stack_media_arr',
			slug: 'automated-homelab-media-stack',
			name: 'Automated Media & Arr Stack',
			purpose: 'Hands-off media discovery, sorting, and streaming behind reverse proxy SSO.',
			description:
				'Classic self-hosted media automation foundation running cleanly on a NAS with Caddy + Authelia ingress.',
			tier: 'official' as const,
			substackId: 'sub_homelab',
			createdById: 'user_kade',
			hardwareNotes: 'Runs smoothly on Synology NAS or N100 Mini PC with >= 4 GB RAM.',
			installGuide:
				'1. Put Caddy + Authelia in front.\n2. Mount unified /data volume for hardlinks.\n3. Monitor host health with Beszel.',
			recommendCount: 52,
			visibilityCount: 18,
			loveCount: 61,
			usedInLabsCount: 41,
			downloadsCount: 2140,
			createdAt: hoursAgo(24 * 45),
			updatedAt: hoursAgo(24 * 40)
		},
		{
			id: 'stack_tiny_vps',
			slug: 'tiny-vps-observability-kit',
			name: 'Tiny VPS Observability Kit',
			purpose: 'Monitor all your cloud micro-VMs and home boxes in under 30 MB of RAM.',
			description:
				'Ditches heavy Prometheus + Grafana clusters for Beszel + Caddy so free-tier VMs stay fast.',
			tier: 'community' as const,
			substackId: 'sub_tiny',
			createdById: 'user_vex',
			hardwareNotes: 'Works on 512 MB RAM micro-VMs (Oracle Free Tier / GCP e2-micro).',
			installGuide:
				'1. Deploy Beszel hub on your primary micro-VM.\n2. Install tiny agents on each host.\n3. Proxy securely over Tailscale + Caddy.',
			recommendCount: 21,
			visibilityCount: 9,
			loveCount: 23,
			usedInLabsCount: 17,
			downloadsCount: 640,
			createdAt: hoursAgo(24 * 150),
			updatedAt: hoursAgo(24 * 140)
		},
		{
			id: 'stack_local_voice',
			slug: 'local-voice-agent-stack',
			name: 'Local Voice Agent Stack',
			purpose: 'Offline wake-word, Whisper STT, local LLM, and neural TTS for smart home control.',
			description: 'Run a private voice assistant on your own workstation with zero cloud audio uploads.',
			tier: 'official' as const,
			substackId: 'sub_voice',
			createdById: 'user_mira',
			hardwareNotes: '8 GB+ VRAM or fast CPU for real-time STT/TTS.',
			installGuide: '1. Deploy faster-whisper.\n2. Wire llama.cpp.\n3. Add Piper or Kokoro TTS.',
			recommendCount: 29,
			visibilityCount: 22,
			loveCount: 38,
			usedInLabsCount: 15,
			downloadsCount: 730,
			createdAt: hoursAgo(14),
			updatedAt: hoursAgo(6)
		},
		{
			id: 'stack_tailscale_mesh',
			slug: 'zero-trust-tailscale-mesh',
			name: 'Zero-Trust Tailscale Mesh',
			purpose: 'Private WireGuard overlay with AdGuard DNS, Caddy internal TLS, and SSH.',
			description: 'Access every homelab host and phone securely from anywhere without opening WAN ports.',
			tier: 'official' as const,
			substackId: 'sub_networking',
			createdById: 'user_founder',
			hardwareNotes: 'Runs on router, NAS, laptop, and mobile.',
			installGuide: '1. Enable Tailscale subnet router.\n2. Point Split DNS to AdGuard.\n3. Serve *.home via Caddy.',
			recommendCount: 44,
			visibilityCount: 19,
			loveCount: 51,
			usedInLabsCount: 36,
			downloadsCount: 1620,
			createdAt: hoursAgo(24 * 2),
			updatedAt: hoursAgo(24 * 1)
		},
		{
			id: 'stack_knowledge_rag',
			slug: 'personal-knowledge-rag',
			name: 'Personal Knowledge & RAG Hub',
			purpose: 'Index Obsidian notes, Paperless PDFs, and Git repos into one searchable local brain.',
			description: 'Combines Paperless-ngx, Syncthing, and local embeddings for instant private search.',
			tier: 'community' as const,
			substackId: 'sub_knowledge',
			createdById: 'user_mira',
			hardwareNotes: '4 GB+ RAM; optional GPU for faster embeddings.',
			installGuide: '1. Sync Markdown via Syncthing.\n2. OCR scans with Paperless-ngx.\n3. Index locally.',
			recommendCount: 25,
			visibilityCount: 17,
			loveCount: 30,
			usedInLabsCount: 12,
			downloadsCount: 540,
			createdAt: hoursAgo(24 * 5),
			updatedAt: hoursAgo(24 * 4)
		},
		{
			id: 'stack_private_git',
			slug: 'self-hosted-git-ci-forge',
			name: 'Self-Hosted Git & CI Forge',
			purpose: 'Forgejo + Woodpecker CI + container registry on a single lightweight ARM VM.',
			description: 'Full GitHub alternative you own 100%, running comfortably on Oracle Free Tier ARM.',
			tier: 'official' as const,
			substackId: 'sub_devops',
			createdById: 'user_kade',
			hardwareNotes: 'Runs in <512 MB RAM on ARM64 or x86_64.',
			installGuide: '1. Deploy Forgejo.\n2. Attach Woodpecker runner.\n3. Proxy behind Caddy.',
			recommendCount: 31,
			visibilityCount: 14,
			loveCount: 29,
			usedInLabsCount: 21,
			downloadsCount: 980,
			createdAt: hoursAgo(24 * 9),
			updatedAt: hoursAgo(24 * 8)
		},
		{
			id: 'stack_photo_vault',
			slug: 'private-photo-video-vault',
			name: 'Private Photo & Video Vault',
			purpose: 'Immich + automated restic encrypted offsite backups for full Google Photos replacement.',
			description: 'Fast mobile sync, local face/CLIP search, and 3-2-1 encrypted backups.',
			tier: 'official' as const,
			substackId: 'sub_media',
			createdById: 'user_kade',
			hardwareNotes: '8 GB RAM + optional GPU/iGPU for ML indexing.',
			installGuide: '1. Run Immich Compose.\n2. Schedule restic nightly snapshots.',
			recommendCount: 47,
			visibilityCount: 26,
			loveCount: 58,
			usedInLabsCount: 39,
			downloadsCount: 1950,
			createdAt: hoursAgo(24 * 13),
			updatedAt: hoursAgo(24 * 12)
		},
		{
			id: 'stack_rust_cli_kit',
			slug: 'modern-rust-cli-powerkit',
			name: 'Modern Rust CLI Powerkit',
			purpose: 'Drop-in blazing-fast replacements for ls, grep, find, cat, and top.',
			description: 'ripgrep, fd, bat, eza, zoxide, fzf, and btop wired into a clean shell profile.',
			tier: 'community' as const,
			substackId: 'sub_tiny',
			createdById: 'user_vex',
			hardwareNotes: 'Any Linux or macOS terminal.',
			installGuide: 'Install via pacman/brew and source shell aliases.',
			recommendCount: 39,
			visibilityCount: 15,
			loveCount: 44,
			usedInLabsCount: 28,
			downloadsCount: 1410,
			createdAt: hoursAgo(24 * 18),
			updatedAt: hoursAgo(24 * 15)
		},
		{
			id: 'stack_ids_hardening',
			slug: 'homelab-ids-firewall-shield',
			name: 'Homelab IDS & Firewall Shield',
			purpose: 'CrowdSec + fail2ban + nftables anomaly alerts piped straight to ntfy.',
			description: 'Real-time intrusion detection and automated IP bouncers with instant phone push alerts.',
			tier: 'community' as const,
			substackId: 'sub_security',
			createdById: 'user_vex',
			hardwareNotes: 'Runs on router or ingress Linux host (<100 MB RAM).',
			installGuide: '1. Install CrowdSec + firewall bouncer.\n2. Wire ntfy webhook.',
			recommendCount: 23,
			visibilityCount: 16,
			loveCount: 25,
			usedInLabsCount: 11,
			downloadsCount: 490,
			createdAt: hoursAgo(24 * 22),
			updatedAt: hoursAgo(24 * 20)
		},
		{
			id: 'stack_home_auto',
			slug: 'local-first-smart-home',
			name: 'Local-First Smart Home Core',
			purpose: 'Home Assistant + Mosquitto MQTT + Zigbee2MQTT with zero cloud dependency.',
			description: 'Instant local lighting, climate, and presence automations that work even if WAN is down.',
			tier: 'official' as const,
			substackId: 'sub_automation',
			createdById: 'user_founder',
			hardwareNotes: 'Mini PC, Raspberry Pi 4+, or VM with USB Zigbee dongle.',
			installGuide: '1. Run Home Assistant + Mosquitto.\n2. Pair Zigbee2MQTT.',
			recommendCount: 41,
			visibilityCount: 13,
			loveCount: 49,
			usedInLabsCount: 33,
			downloadsCount: 1540,
			createdAt: hoursAgo(24 * 28),
			updatedAt: hoursAgo(24 * 25)
		},
		{
			id: 'stack_mcp_agent_lab',
			slug: 'mcp-coding-agent-workbench',
			name: 'MCP Coding Agent Workbench',
			purpose: 'Multi-agent local workflow with MCP filesystem, Git, DB, and browser servers.',
			description: 'Connect local or frontier coding agents to structured tools with clean audit logs.',
			tier: 'community' as const,
			substackId: 'sub_agents',
			createdById: 'user_mira',
			hardwareNotes: 'Any dev laptop with Node 22+ or Python 3.12+.',
			installGuide: 'Configure MCP servers in your agent config.',
			recommendCount: 33,
			visibilityCount: 28,
			loveCount: 40,
			usedInLabsCount: 19,
			downloadsCount: 1120,
			createdAt: hoursAgo(18),
			updatedAt: hoursAgo(10)
		},
		{
			id: 'stack_email_archive',
			slug: 'self-hosted-mail-archive',
			name: 'Unified Mail Hub & Archive',
			purpose: 'mbsync + notmuch + Dovecot IMAP archive with automatic Paperless attachment intake.',
			description: 'Own a searchable local archive of every inbox with instant full-text search.',
			tier: 'community' as const,
			substackId: 'sub_storage',
			createdById: 'user_founder',
			hardwareNotes: 'Low CPU/RAM; runs nicely on NAS or ARM VM.',
			installGuide: '1. Mirror mail via mbsync.\n2. Index with notmuch.\n3. Serve via Dovecot.',
			recommendCount: 17,
			visibilityCount: 11,
			loveCount: 21,
			usedInLabsCount: 8,
			downloadsCount: 295,
			createdAt: hoursAgo(24 * 35),
			updatedAt: hoursAgo(24 * 30)
		},
		{
			id: 'stack_backup_321',
			slug: 'encrypted-321-backup-kit',
			name: 'Encrypted 3-2-1 Backup Kit',
			purpose: 'restic + rclone + systemd timers + ntfy health pings for zero-anxiety backups.',
			description: 'Deduplicated, encrypted nightly snapshots to local NAS and remote cloud storage.',
			tier: 'official' as const,
			substackId: 'sub_storage',
			createdById: 'user_kade',
			hardwareNotes: 'Runs on any Linux host with minimal CPU.',
			installGuide: '1. Init restic repo.\n2. Add systemd timer.\n3. Alert failures to ntfy.',
			recommendCount: 35,
			visibilityCount: 12,
			loveCount: 37,
			usedInLabsCount: 29,
			downloadsCount: 1280,
			createdAt: hoursAgo(24 * 60),
			updatedAt: hoursAgo(24 * 55)
		},
		{
			id: 'stack_game_stream',
			slug: 'low-latency-lan-game-stream',
			name: 'Low-Latency LAN Game Stream',
			purpose: 'Sunshine + Moonlight + virtual display driver for 4K 120fps couch streaming.',
			description: 'Stream your desktop GPU to Shield, TV, tablet, or phone with near-zero latency.',
			tier: 'community' as const,
			substackId: 'sub_media',
			createdById: 'user_founder',
			hardwareNotes: 'Host GPU with NVENC/VAAPI + wired gigabit LAN.',
			installGuide: '1. Install Sunshine on host.\n2. Pair Moonlight client.',
			recommendCount: 26,
			visibilityCount: 10,
			loveCount: 32,
			usedInLabsCount: 18,
			downloadsCount: 870,
			createdAt: hoursAgo(24 * 75),
			updatedAt: hoursAgo(24 * 70)
		},
		{
			id: 'stack_terminal_dev',
			slug: 'gpu-terminal-dev-suite',
			name: 'GPU Terminal & Multiplexer Suite',
			purpose: 'Ghostty/Foot + Fish/Zsh + Starship + tmux + lazygit for instant keyboard flow.',
			description: 'Sub-millisecond terminal rendering with clean git TUI and session persistence.',
			tier: 'community' as const,
			substackId: 'sub_terminals',
			createdById: 'user_vex',
			hardwareNotes: 'Any Linux or macOS workstation.',
			installGuide: 'Install terminal + Starship + lazygit and link dotfiles.',
			recommendCount: 30,
			visibilityCount: 14,
			loveCount: 35,
			usedInLabsCount: 24,
			downloadsCount: 1090,
			createdAt: hoursAgo(24 * 95),
			updatedAt: hoursAgo(24 * 90)
		},
		{
			id: 'stack_privacy_search',
			slug: 'degoogled-search-reader',
			name: 'De-Googled Search & Reader',
			purpose: 'SearXNG + FreshRSS + Linkding + Redlib for tracker-free daily browsing.',
			description: 'Aggregate search, RSS feeds, and bookmarks on your own box with zero ads.',
			tier: 'official' as const,
			substackId: 'sub_browsers',
			createdById: 'user_kade',
			hardwareNotes: 'Runs in ~300 MB RAM on any micro-VM or NAS.',
			installGuide: 'Deploy SearXNG, FreshRSS, and Linkding via Docker Compose.',
			recommendCount: 38,
			visibilityCount: 20,
			loveCount: 43,
			usedInLabsCount: 27,
			downloadsCount: 1360,
			createdAt: hoursAgo(24 * 120),
			updatedAt: hoursAgo(24 * 115)
		},
		{
			id: 'stack_finance_home',
			slug: 'private-budget-bills-stack',
			name: 'Private Budget & Bills Stack',
			purpose: 'Actual Budget + Wallos subscription tracker with zero bank-aggregator tracking.',
			description: 'Envelope budgeting and recurring bill alerts completely self-hosted.',
			tier: 'community' as const,
			substackId: 'sub_tools',
			createdById: 'user_founder',
			hardwareNotes: 'Runs in <150 MB RAM on NAS or micro-VM.',
			installGuide: 'Deploy Actual Budget and Wallos behind Authelia SSO.',
			recommendCount: 24,
			visibilityCount: 8,
			loveCount: 28,
			usedInLabsCount: 16,
			downloadsCount: 710,
			createdAt: hoursAgo(24 * 210),
			updatedAt: hoursAgo(24 * 200)
		}
	];

	for (const st of seedStacks) {
		await db.insert(stacks).values(st).onConflictDoNothing();
	}

	const seedStackItems = [
		{
			id: 'si_1',
			stackId: 'stack_selfhost_baseline',
			projectId: 'proj_caddy',
			role: 'Reverse Proxy & TLS',
			sortOrder: 1,
			notes: 'Handles automatic certificates and clean routing.'
		},
		{
			id: 'si_2',
			stackId: 'stack_selfhost_baseline',
			projectId: 'proj_authelia',
			role: 'SSO & 2FA Gatekeeper',
			sortOrder: 2,
			notes: 'Protects web apps with TOTP and passkeys.'
		},
		{
			id: 'si_3',
			stackId: 'stack_selfhost_baseline',
			projectId: 'proj_beszel',
			role: 'Host & Container Monitoring',
			sortOrder: 3,
			notes: 'Tracks CPU, RAM, and disk with minimal overhead.'
		}
	];

	for (const item of seedStackItems) {
		await db.insert(stackItems).values(item).onConflictDoNothing();
	}

	const seedUserEntries = [
		{
			id: 'use_1',
			userId: 'user_founder',
			stackId: 'stack_selfhost_baseline',
			projectId: null,
			usageStatus: 'running' as const,
			notes: 'Running on Synology DS218+ behind Tailscale and Caddy.',
			hardwareContext: 'Synology DS218+ (10 GB RAM)'
		},
		{
			id: 'use_2',
			userId: 'user_founder',
			stackId: null,
			projectId: 'proj_omarchy',
			usageStatus: 'running' as const,
			notes: 'Daily driver laptop workstation.',
			hardwareContext: 'Acer Laptop'
		},
		{
			id: 'use_3',
			userId: 'user_mira',
			stackId: null,
			projectId: 'proj_llamacpp',
			usageStatus: 'running' as const,
			notes: 'Primary inference backend for local coding agents.',
			hardwareContext: 'RTX 4090'
		},
		{
			id: 'use_4',
			userId: 'user_mira',
			stackId: null,
			projectId: 'proj_exo',
			usageStatus: 'trying' as const,
			notes: 'Testing 70B Q4 split across workstation + Mac Studio.',
			hardwareContext: '3-node LAN'
		},
		{
			id: 'use_5',
			userId: 'user_kade',
			stackId: 'stack_selfhost_baseline',
			projectId: null,
			usageStatus: 'running' as const,
			notes: 'Swapped Nginx Proxy Manager for Caddy + Authelia and never looked back.',
			hardwareContext: 'N100 Mini PC'
		},
		{
			id: 'use_6',
			userId: 'user_vex',
			stackId: null,
			projectId: 'proj_beszel',
			usageStatus: 'running' as const,
			notes: 'Finally killed my bloated Grafana/Prometheus VM for home boxes.',
			hardwareContext: 'Micro VPS'
		}
	];

	for (const entry of seedUserEntries) {
		await db
			.insert(userStackEntries)
			.values({
				...entry,
				createdAt: hoursAgo(20),
				updatedAt: now
			})
			.onConflictDoNothing();
	}

	const seedComments = [
		{
			id: 'cmt_seed_1',
			targetType: 'project' as const,
			targetId: 'proj_caddy',
			authorId: 'user_founder',
			body: 'Running Caddy on a Synology DS218+ serving *.home:4443 behind Authelia SSO. Zero drama and practically invisible RAM usage.',
			createdAt: hoursAgo(12)
		},
		{
			id: 'cmt_seed_2',
			targetType: 'project' as const,
			targetId: 'proj_caddy',
			authorId: 'user_kade',
			body: 'The Caddyfile alone saves hours. Anyone still hand-writing 120-line Nginx SSL blocks for a homelab is doing it on hard mode.',
			createdAt: hoursAgo(5)
		},
		{
			id: 'cmt_seed_2b',
			targetType: 'project' as const,
			targetId: 'proj_caddy',
			authorId: 'user_vex',
			body: 'Pairing Caddy with Cloudflare DNS-01 gives wildcard internal TLS without exposing port 80. Worth the 5-minute xcaddy build.',
			createdAt: hoursAgo(2)
		},
		{
			id: 'cmt_seed_3',
			targetType: 'project' as const,
			targetId: 'proj_llamacpp',
			authorId: 'user_mira',
			body: 'Vulkan backend on Linux has gotten shockingly fast lately. Still the sharpest tool in the local AI shed.',
			createdAt: hoursAgo(6)
		},
		{
			id: 'cmt_seed_3b',
			targetType: 'project' as const,
			targetId: 'proj_llamacpp',
			authorId: 'user_founder',
			body: 'llama-server with --flash-attn and Q4_K_M is my daily baseline. Zero Python dependency hell.',
			createdAt: hoursAgo(3)
		},
		{
			id: 'cmt_seed_3c',
			targetType: 'project' as const,
			targetId: 'proj_llamacpp',
			authorId: 'user_vex',
			body: 'Compiles in under a minute and runs everywhere from an old ThinkPad to a multi-GPU box.',
			createdAt: hoursAgo(1)
		},
		{
			id: 'cmt_seed_4',
			targetType: 'project' as const,
			targetId: 'proj_exo',
			authorId: 'user_mira',
			body: 'Pooling an old MacBook + Linux desktop over 2.5GbE actually works way better than expected for big models.',
			createdAt: hoursAgo(4)
		},
		{
			id: 'cmt_seed_4b',
			targetType: 'project' as const,
			targetId: 'proj_exo',
			authorId: 'user_kade',
			body: 'Auto-discovery on LAN is slick. Curious how it handles mixed Intel Arc + Apple Silicon nodes over Tailscale.',
			createdAt: hoursAgo(1)
		},
		{
			id: 'cmt_seed_5',
			targetType: 'project' as const,
			targetId: 'proj_beszel',
			authorId: 'user_vex',
			body: 'Replaced a 1.4 GB Prometheus/Grafana stack with a 12 MB Go binary. Instant favorite.',
			createdAt: hoursAgo(8)
		},
		{
			id: 'cmt_seed_5b',
			targetType: 'project' as const,
			targetId: 'proj_beszel',
			authorId: 'user_kade',
			body: 'Docker container stats + S.M.A.R.T. alerts out of the box. Runs on my N100 and Oracle micro VM with zero sweat.',
			createdAt: hoursAgo(3)
		},
		{
			id: 'cmt_seed_5c',
			targetType: 'project' as const,
			targetId: 'proj_beszel',
			authorId: 'user_founder',
			body: 'The agent is basically invisible in htop. Best homelab monitoring win of the last two years.',
			createdAt: hoursAgo(1)
		},
		{
			id: 'cmt_seed_6',
			targetType: 'project' as const,
			targetId: 'proj_omarchy',
			authorId: 'user_vex',
			body: 'Best out-of-the-box Hyprland setup I have seen. Saves two weekends of dotfile bikeshedding.',
			createdAt: hoursAgo(5)
		},
		{
			id: 'cmt_seed_6b',
			targetType: 'project' as const,
			targetId: 'proj_omarchy',
			authorId: 'user_founder',
			body: 'Running it daily on an Acer laptop. Theme switching across terminal, bar, and apps in one command spoils you fast.',
			createdAt: hoursAgo(2)
		},
		{
			id: 'cmt_seed_6c',
			targetType: 'project' as const,
			targetId: 'proj_omarchy',
			authorId: 'user_mira',
			body: 'Love how opinionated it is without locking you out of standard Arch packages.',
			createdAt: hoursAgo(1)
		},
		{
			id: 'cmt_seed_7',
			targetType: 'project' as const,
			targetId: 'proj_authelia',
			authorId: 'user_kade',
			body: 'Passkeys + forward_auth in ~40 MB RAM. Authentik is cool if you want a big UI, but Authelia is unbeatable on a NAS.',
			createdAt: hoursAgo(7)
		},
		{
			id: 'cmt_seed_7b',
			targetType: 'project' as const,
			targetId: 'proj_authelia',
			authorId: 'user_vex',
			body: 'Config is a single readable YAML file you can version control cleanly in Git.',
			createdAt: hoursAgo(2)
		},
		{
			id: 'cmt_seed_8',
			targetType: 'project' as const,
			targetId: 'proj_cachyos',
			authorId: 'user_mira',
			body: 'x86-64-v4 repos plus the BORE scheduler make desktop multitasking noticeably snappier.',
			createdAt: hoursAgo(9)
		},
		{
			id: 'cmt_seed_8b',
			targetType: 'project' as const,
			targetId: 'proj_cachyos',
			authorId: 'user_kade',
			body: 'Deserves its #1 spot on DistroWatch right now. Fast Arch install without breaking every week.',
			createdAt: hoursAgo(3)
		}
	];

	for (const c of seedComments) {
		await db
			.insert(comments)
			.values({
				...c,
				status: 'active',
				updatedAt: c.createdAt
			})
			.onConflictDoNothing();
	}

	const inventoryCount = await seedSystemInventory(db);
	const eco = await seedLivingEcosystem(db);
	const exp = await seedExpansion(db);
	const w3 = await seedWave3(db);
	const terms = await seedCategoryTerminals(db);
	const browsers = await seedCategoryBrowsers(db);
	console.log(
		`Seed complete (+${inventoryCount} system tools, +${exp.projects + w3.projects + terms.projects + browsers.projects} expansion tools, +${exp.stacks + w3.stacks + terms.stacks + browsers.stacks} stacks, +${eco.alternativeEdges + exp.altEdges + w3.altEdges + terms.altEdges + browsers.altEdges} alternative edges, +${eco.stackLinks + exp.stackItemLinks + w3.stackLinks + terms.stackLinks + browsers.stackLinks} stack links, +${w3.commentsInserted} new comments).`
	);
}

seed()
	.then(() => process.exit(0))
	.catch((err) => {
		console.error('Seed failed:', err);
		process.exit(1);
	});
