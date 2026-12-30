import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import * as schema from './schema';
import { projectAlternatives, stackItems } from './schema';

interface AltPair {
	id: string;
	a: string;
	b: string;
	reasonAtoB: string;
	reasonBtoA: string;
	upvotes: number;
}

const ALTERNATIVE_PAIRS: AltPair[] = [
	// Local AI & Inference
	{
		id: 'ollama_llamacpp',
		a: 'proj_ollama',
		b: 'proj_llamacpp',
		reasonAtoB: 'Lower-level C++ engine with finer GGUF quantization, Vulkan/SYCL control, and zero daemon wrapper',
		reasonBtoA: 'Single-command model pulls, automatic GPU offloading, and turnkey local REST API',
		upvotes: 42
	},
	{
		id: 'ollama_exo',
		a: 'proj_ollama',
		b: 'proj_exo',
		reasonAtoB: 'Distributed multi-device cluster inference across mixed laptops and desktops on LAN',
		reasonBtoA: 'Simpler single-machine runtime with massive model library and instant CLI',
		upvotes: 26
	},
	{
		id: 'openwebui_litellm',
		a: 'proj_open_webui',
		b: 'proj_litellm',
		reasonAtoB: 'Headless OpenAI-compatible routing proxy for apps, agents, and multi-provider fallbacks',
		reasonBtoA: 'Full ChatGPT-style web interface with RAG, voice, and multi-model chat UI',
		upvotes: 21
	},

	// Terminals & Editors
	{
		id: 'kitty_foot',
		a: 'proj_kitty',
		b: 'proj_foot',
		reasonAtoB: 'Wayland-only pure C terminal using under 15 MB RAM with instant server-mode startup',
		reasonBtoA: 'GPU-accelerated cross-platform terminal with image protocol, kittens, and macOS support',
		upvotes: 31
	},
	{
		id: 'tmux_kitty',
		a: 'proj_tmux',
		b: 'proj_kitty',
		reasonAtoB: 'Native GPU tabs/splits and image rendering inside the terminal emulator itself',
		reasonBtoA: 'Persistent detachable sessions that survive SSH/Mosh disconnects and terminal restarts',
		upvotes: 28
	},

	// Containers & VMs
	{
		id: 'podman_qemu',
		a: 'proj_podman',
		b: 'proj_qemu',
		reasonAtoB: 'Full kernel/OS isolation (run FreeBSD, Windows, or custom OSes via KVM/UEFI)',
		reasonBtoA: 'Near-zero overhead rootless OCI containers sharing the host Linux kernel',
		upvotes: 24
	},
	{
		id: 'dozzle_portainer',
		a: 'proj_dozzle',
		b: 'proj_portainer',
		reasonAtoB: 'Full web management for stacks, volumes, networks, and container lifecycle',
		reasonBtoA: 'Ultra-light (~30 MB RAM) read-only real-time container log viewer with instant search',
		upvotes: 33
	},
	{
		id: 'dozzle_lazydocker',
		a: 'proj_dozzle',
		b: 'proj_lazydocker',
		reasonAtoB: 'Zero-background-RAM terminal UI over SSH for inspecting and restarting containers',
		reasonBtoA: 'Always-available browser UI with multi-host agents and live log filtering',
		upvotes: 27
	},
	{
		id: 'portainer_lazydocker',
		a: 'proj_portainer',
		b: 'proj_lazydocker',
		reasonAtoB: 'Fast keyboard-driven TUI over SSH with zero web server or database footprint',
		reasonBtoA: 'Visual browser dashboard for managing multiple Docker hosts and Compose stacks',
		upvotes: 29
	},
	{
		id: 'qemu_virtmanager',
		a: 'proj_qemu',
		b: 'proj_virt_manager',
		reasonAtoB: 'Graphical GTK desktop console for managing libvirt VMs, snapshots, and SPICE displays',
		reasonBtoA: 'Direct CLI/systemd control for headless VMs, custom UEFI flags, and port forwarding',
		upvotes: 22
	},

	// Monitoring & Observability
	{
		id: 'beszel_grafana',
		a: 'proj_beszel',
		b: 'proj_grafana',
		reasonAtoB: 'Deep PromQL dashboards, multi-source panels, and enterprise-grade observability',
		reasonBtoA: 'Single-binary hub + ~10 MB agent with zero YAML or Prometheus config required',
		upvotes: 39
	},
	{
		id: 'beszel_uptimekuma',
		a: 'proj_beszel',
		b: 'proj_uptime_kuma',
		reasonAtoB: 'Focused on HTTP/TCP/cert uptime checks, push heartbeats, and public status pages',
		reasonBtoA: 'Focused on CPU, RAM, disk, and Docker container metrics per host',
		upvotes: 34
	},
	{
		id: 'btop_beszel',
		a: 'proj_btop',
		b: 'proj_beszel',
		reasonAtoB: 'Historical multi-host web dashboard with alerts and Docker container tracking',
		reasonBtoA: 'Instant real-time terminal monitor with per-core and GPU graphs over SSH',
		upvotes: 25
	},
	{
		id: 'uptimekuma_changedetection',
		a: 'proj_uptime_kuma',
		b: 'proj_changedetection',
		reasonAtoB: 'Tracks content/price/release diffs on web pages and JSON endpoints',
		reasonBtoA: 'Monitors service availability, TLS expiry, TCP ports, and cron heartbeats',
		upvotes: 19
	},

	// Networking & Remote Access
	{
		id: 'rustconn_guacamole',
		a: 'proj_rustconn',
		b: 'proj_guacamole',
		reasonAtoB: 'Clientless browser-based HTML5 gateway accessible from any locked-down device',
		reasonBtoA: 'Native Wayland/GTK4 desktop speed with zero server setup and Mosh/SPICE support',
		upvotes: 23
	},
	{
		id: 'rustconn_serverbox',
		a: 'proj_rustconn',
		b: 'proj_server_box',
		reasonAtoB: 'Includes native Android & iOS mobile apps with live CPU/RAM/Docker server status widgets',
		reasonBtoA: 'Focused Linux desktop GTK4 manager supporting RDP, VNC, SPICE, and SSH',
		upvotes: 21
	},
	{
		id: 'sunshine_guacamole',
		a: 'proj_sunshine',
		b: 'proj_guacamole',
		reasonAtoB: 'Works inside any browser over HTTPS without installing a Moonlight client',
		reasonBtoA: 'Hardware-encoded 60+ fps HEVC/AV1 low-latency streaming for gaming and desktop use',
		upvotes: 26
	},
	{
		id: 'caddy_adguard',
		a: 'proj_caddy',
		b: 'proj_adguard_home',
		reasonAtoB: 'Network-wide DNS sinkhole and custom local DNS rewrites before HTTP traffic hits your proxy',
		reasonBtoA: 'Automatic TLS reverse proxy and forward-auth gateway for self-hosted web apps',
		upvotes: 18
	},

	// Storage & Backups
	{
		id: 'restic_backrest',
		a: 'proj_restic',
		b: 'proj_backrest',
		reasonAtoB: 'Adds a clean web UI, snapshot file browser, and visual scheduling on top of Restic',
		reasonBtoA: 'Pure CLI binary ideal for minimal systemd timers and scripted headless backups',
		upvotes: 35
	},
	{
		id: 'syncthing_rclone',
		a: 'proj_syncthing',
		b: 'proj_rclone',
		reasonAtoB: 'Mounts and syncs SFTP, WebDAV, S3, and 70+ cloud backends on demand via FUSE',
		reasonBtoA: 'Continuous real-time peer-to-peer sync between laptops, NAS, and phones with zero server',
		upvotes: 37
	},

	// Media & Downloads
	{
		id: 'jellyfin_kodi',
		a: 'proj_jellyfin',
		b: 'proj_kodi',
		reasonAtoB: 'Direct local 10-foot home theater player with native codec playback and skins',
		reasonBtoA: 'Centralized multi-user server with hardware transcoding and mobile/web streaming',
		upvotes: 32
	},
	{
		id: 'jellyfin_navidrome',
		a: 'proj_jellyfin',
		b: 'proj_navidrome',
		reasonAtoB: 'Dedicated ultra-light (~40 MB RAM) music server with native Subsonic mobile app support',
		reasonBtoA: 'All-in-one server handling movies, TV, live TV, and music under one roof',
		upvotes: 30
	},
	{
		id: 'jellyfin_audiobookshelf',
		a: 'proj_jellyfin',
		b: 'proj_audiobookshelf',
		reasonAtoB: 'Purpose-built for audiobooks and podcasts with chapter sync and native offline mobile apps',
		reasonBtoA: 'Unified video and media server if you want fewer containers to maintain',
		upvotes: 34
	},
	{
		id: 'qbittorrent_sabnzbd',
		a: 'proj_qbittorrent',
		b: 'proj_sabnzbd',
		reasonAtoB: 'SSL Usenet binary downloader with full-line-speed encrypted downloads and zero seeding',
		reasonBtoA: 'Peer-to-peer BitTorrent client with I2P support and private tracker compatibility',
		upvotes: 28
	},

	// Knowledge, Notes & Finance
	{
		id: 'obsidian_paperless',
		a: 'proj_obsidian',
		b: 'proj_paperless_ngx',
		reasonAtoB: 'Automated PDF/receipt OCR pipeline, tagging, and full-text document archive',
		reasonBtoA: 'Local-first plain Markdown notes, backlinks, and personal knowledge graph',
		upvotes: 25
	},
	{
		id: 'actual_wallos',
		a: 'proj_actual_budget',
		b: 'proj_wallos',
		reasonAtoB: 'Focused strictly on recurring subscriptions and renewal alerts in ~40 MB RAM',
		reasonBtoA: 'Complete zero-based envelope budgeting, bank rules, and net-worth tracking',
		upvotes: 24
	},
	{
		id: 'freshrss_linkding',
		a: 'proj_freshrss',
		b: 'proj_linkding',
		reasonAtoB: 'Permanent tagged bookmark vault with archived HTML snapshots',
		reasonBtoA: 'Chronological RSS/Atom feed reader for following blogs, repos, and news',
		upvotes: 17
	},

	// OS & Distros
	{
		id: 'omarchy_freebsd',
		a: 'proj_omarchy',
		b: 'proj_freebsd',
		reasonAtoB: 'Cohesive BSD Unix with native ZFS, Jails, DTrace, and rock-solid server stability',
		reasonBtoA: 'Turnkey Arch + Hyprland Wayland desktop with bleeding-edge Linux hardware and AI support',
		upvotes: 22
	},
	{
		id: 'omarchy_cachyos',
		a: 'proj_omarchy',
		b: 'proj_cachyos',
		reasonAtoB: 'CPU-optimized x86-64-v4 repos and BORE kernel with choice of KDE, GNOME, or Hyprland',
		reasonBtoA: 'Opinionated cohesive Wayland/Hyprland workstation with unified theming and shortcuts out of the box',
		upvotes: 36
	},

	// Security & Auth
	{
		id: 'vaultwarden_rbw',
		a: 'proj_vaultwarden',
		b: 'proj_rbw',
		reasonAtoB: 'Instant Rust terminal CLI client with pinentry agent for scripts and shell workflows',
		reasonBtoA: 'Self-hosted Bitwarden-compatible server backend powering desktop, browser, and mobile apps',
		upvotes: 20
	},
	{
		id: 'homeassistant_n8n',
		a: 'proj_home_assistant',
		b: 'proj_n8n',
		reasonAtoB: 'Visual API/webhook and AI agent workflow orchestrator beyond smart-home devices',
		reasonBtoA: 'Local-first smart home hub with native MQTT, Zigbee, Matter, and physical device entities',
		upvotes: 29
	}
];

interface StackItemSeed {
	stackId: string;
	projectId: string;
	role: string;
	position: number;
}

const STACK_ITEMS_SEED: StackItemSeed[] = [
	// 1. Secure Self-Hosting Baseline
	{ stackId: 'stack_selfhost_baseline', projectId: 'proj_tailscale', role: 'Private Mesh VPN', position: 3 },
	{ stackId: 'stack_selfhost_baseline', projectId: 'proj_vaultwarden', role: 'Password Vault', position: 4 },
	{ stackId: 'stack_selfhost_baseline', projectId: 'proj_homepage', role: 'Homelab Dashboard', position: 5 },
	{ stackId: 'stack_selfhost_baseline', projectId: 'proj_dozzle', role: 'Container Logs', position: 6 },

	// 2. Local AI & Coding Agent Rig
	{ stackId: 'stack_local_ai_rig', projectId: 'proj_ollama', role: 'Turnkey LLM Runner', position: 3 },
	{ stackId: 'stack_local_ai_rig', projectId: 'proj_open_webui', role: 'Self-Hosted Chat UI', position: 4 },
	{ stackId: 'stack_local_ai_rig', projectId: 'proj_litellm', role: 'Unified Model Proxy', position: 5 },

	// 3. Zero-Bloat Wayland Workstation
	{ stackId: 'stack_wayland_dev', projectId: 'proj_hyprland', role: 'Wayland Compositor', position: 2 },
	{ stackId: 'stack_wayland_dev', projectId: 'proj_kitty', role: 'GPU Terminal', position: 3 },
	{ stackId: 'stack_wayland_dev', projectId: 'proj_micro', role: 'Terminal Editor', position: 4 },
	{ stackId: 'stack_wayland_dev', projectId: 'proj_satty', role: 'Screenshot Annotator', position: 5 },
	{ stackId: 'stack_wayland_dev', projectId: 'proj_rustconn', role: 'SSH/RDP/VNC Manager', position: 6 },

	// 4. Automated Homelab Media Stack
	{ stackId: 'stack_media_arr', projectId: 'proj_jellyfin', role: 'Video Media Server', position: 1 },
	{ stackId: 'stack_media_arr', projectId: 'proj_audiobookshelf', role: 'Audiobooks & Podcasts', position: 2 },
	{ stackId: 'stack_media_arr', projectId: 'proj_navidrome', role: 'Music Server', position: 3 },
	{ stackId: 'stack_media_arr', projectId: 'proj_kavita', role: 'Ebooks & Comics', position: 4 },
	{ stackId: 'stack_media_arr', projectId: 'proj_prowlarr', role: 'Indexer Manager', position: 5 },
	{ stackId: 'stack_media_arr', projectId: 'proj_qbittorrent', role: 'BitTorrent Client', position: 6 },
	{ stackId: 'stack_media_arr', projectId: 'proj_sabnzbd', role: 'Usenet Downloader', position: 7 },

	// 5. Tiny VPS Observability Kit
	{ stackId: 'stack_tiny_vps', projectId: 'proj_beszel', role: 'Lightweight Host Metrics', position: 1 },
	{ stackId: 'stack_tiny_vps', projectId: 'proj_uptime_kuma', role: 'Uptime & Heartbeats', position: 2 },
	{ stackId: 'stack_tiny_vps', projectId: 'proj_ntfy', role: 'Push Alerts', position: 3 },
	{ stackId: 'stack_tiny_vps', projectId: 'proj_prometheus', role: 'Metrics Scraper', position: 4 },
	{ stackId: 'stack_tiny_vps', projectId: 'proj_grafana', role: 'Dashboards', position: 5 },
	{ stackId: 'stack_tiny_vps', projectId: 'proj_server_box', role: 'Mobile Server Monitor', position: 6 },

	// 6. Local Voice Agent Stack
	{ stackId: 'stack_local_voice', projectId: 'proj_ollama', role: 'Local LLM', position: 1 },
	{ stackId: 'stack_local_voice', projectId: 'proj_llamacpp', role: 'Fast Inference Engine', position: 2 },
	{ stackId: 'stack_local_voice', projectId: 'proj_home_assistant', role: 'Voice & Home Hub', position: 3 },
	{ stackId: 'stack_local_voice', projectId: 'proj_n8n', role: 'Voice Action Workflows', position: 4 },

	// 7. Zero-Trust Tailscale Mesh
	{ stackId: 'stack_tailscale_mesh', projectId: 'proj_tailscale', role: 'WireGuard Mesh VPN', position: 1 },
	{ stackId: 'stack_tailscale_mesh', projectId: 'proj_adguard_home', role: 'Private DNS Sinkhole', position: 2 },
	{ stackId: 'stack_tailscale_mesh', projectId: 'proj_caddy', role: 'Internal HTTPS Proxy', position: 3 },
	{ stackId: 'stack_tailscale_mesh', projectId: 'proj_guacamole', role: 'Browser Remote Gateway', position: 4 },
	{ stackId: 'stack_tailscale_mesh', projectId: 'proj_rustconn', role: 'Desktop Remote Manager', position: 5 },

	// 8. Personal Knowledge & Local RAG
	{ stackId: 'stack_knowledge_rag', projectId: 'proj_obsidian', role: 'Markdown Knowledge Base', position: 1 },
	{ stackId: 'stack_knowledge_rag', projectId: 'proj_paperless_ngx', role: 'OCR Document Archive', position: 2 },
	{ stackId: 'stack_knowledge_rag', projectId: 'proj_syncthing', role: 'P2P Vault Sync', position: 3 },
	{ stackId: 'stack_knowledge_rag', projectId: 'proj_linkding', role: 'Bookmark Vault', position: 4 },
	{ stackId: 'stack_knowledge_rag', projectId: 'proj_stirling_pdf', role: 'Local PDF Toolbox', position: 5 },

	// 9. Self-Hosted Git & CI Forge
	{ stackId: 'stack_private_git', projectId: 'proj_forgejo', role: 'Git Forge & Actions', position: 1 },
	{ stackId: 'stack_private_git', projectId: 'proj_gitleaks', role: 'Secret Scanner', position: 2 },
	{ stackId: 'stack_private_git', projectId: 'proj_lazygit', role: 'Terminal Git UI', position: 3 },
	{ stackId: 'stack_private_git', projectId: 'proj_podman', role: 'Rootless Build Runner', position: 4 },
	{ stackId: 'stack_private_git', projectId: 'proj_dozzle', role: 'Live Build Logs', position: 5 },

	// 10. Private Photo & Video Vault
	{ stackId: 'stack_photo_vault', projectId: 'proj_immich', role: 'Photo & Video Backup', position: 1 },
	{ stackId: 'stack_photo_vault', projectId: 'proj_caddy', role: 'TLS Reverse Proxy', position: 2 },
	{ stackId: 'stack_photo_vault', projectId: 'proj_authelia', role: 'OIDC SSO', position: 3 },
	{ stackId: 'stack_photo_vault', projectId: 'proj_restic', role: 'Encrypted Snapshots', position: 4 },
	{ stackId: 'stack_photo_vault', projectId: 'proj_backrest', role: 'Backup Web UI', position: 5 },

	// 11. Modern Rust CLI Powerkit
	{ stackId: 'stack_rust_cli_kit', projectId: 'proj_atuin', role: 'SQLite Shell History', position: 1 },
	{ stackId: 'stack_rust_cli_kit', projectId: 'proj_bat', role: 'Syntax-Highlighted cat', position: 2 },
	{ stackId: 'stack_rust_cli_kit', projectId: 'proj_eza', role: 'Modern ls', position: 3 },
	{ stackId: 'stack_rust_cli_kit', projectId: 'proj_fzf', role: 'Fuzzy Finder', position: 4 },
	{ stackId: 'stack_rust_cli_kit', projectId: 'proj_starship', role: 'Cross-Shell Prompt', position: 5 },
	{ stackId: 'stack_rust_cli_kit', projectId: 'proj_btop', role: 'System Monitor', position: 6 },
	{ stackId: 'stack_rust_cli_kit', projectId: 'proj_rbw', role: 'Bitwarden CLI', position: 7 },

	// 12. Homelab IDS & Firewall Shield
	{ stackId: 'stack_ids_hardening', projectId: 'proj_crowdsec', role: 'Collaborative IDS', position: 1 },
	{ stackId: 'stack_ids_hardening', projectId: 'proj_adguard_home', role: 'DNS Blocker', position: 2 },
	{ stackId: 'stack_ids_hardening', projectId: 'proj_authelia', role: '2FA / Passkey Gate', position: 3 },
	{ stackId: 'stack_ids_hardening', projectId: 'proj_gitleaks', role: 'Leak Prevention', position: 4 },
	{ stackId: 'stack_ids_hardening', projectId: 'proj_freebsd', role: 'Hardened BSD VM', position: 5 },

	// 13. Local-First Smart Home
	{ stackId: 'stack_home_auto', projectId: 'proj_home_assistant', role: 'Smart Home Core', position: 1 },
	{ stackId: 'stack_home_auto', projectId: 'proj_n8n', role: 'Webhook Automations', position: 2 },
	{ stackId: 'stack_home_auto', projectId: 'proj_ntfy', role: 'Instant Push Alerts', position: 3 },
	{ stackId: 'stack_home_auto', projectId: 'proj_tailscale', role: 'Remote Access', position: 4 },
	{ stackId: 'stack_home_auto', projectId: 'proj_changedetection', role: 'Web Trigger Monitor', position: 5 },

	// 14. MCP & Coding Agent Workbench
	{ stackId: 'stack_mcp_agent_lab', projectId: 'proj_ollama', role: 'Local Model Runtime', position: 1 },
	{ stackId: 'stack_mcp_agent_lab', projectId: 'proj_litellm', role: 'Multi-Model Router', position: 2 },
	{ stackId: 'stack_mcp_agent_lab', projectId: 'proj_open_webui', role: 'Agent Chat UI', position: 3 },
	{ stackId: 'stack_mcp_agent_lab', projectId: 'proj_n8n', role: 'Agent Pipelines', position: 4 },
	{ stackId: 'stack_mcp_agent_lab', projectId: 'proj_searxng', role: 'Private Search API', position: 5 },
	{ stackId: 'stack_mcp_agent_lab', projectId: 'proj_it_tools', role: 'Dev Utilities', position: 6 },

	// 15. Self-Hosted Mail Archive
	{ stackId: 'stack_email_archive', projectId: 'proj_aerc', role: 'Terminal Mail Client', position: 1 },
	{ stackId: 'stack_email_archive', projectId: 'proj_paperless_ngx', role: 'Attachment OCR Intake', position: 2 },
	{ stackId: 'stack_email_archive', projectId: 'proj_restic', role: 'Encrypted Archive Backup', position: 3 },

	// 16. Encrypted 3-2-1 Backup Kit
	{ stackId: 'stack_backup_321', projectId: 'proj_restic', role: 'Deduplicated Backups', position: 1 },
	{ stackId: 'stack_backup_321', projectId: 'proj_backrest', role: 'Backup Web UI', position: 2 },
	{ stackId: 'stack_backup_321', projectId: 'proj_rclone', role: 'Offsite / NAS Mounts', position: 3 },
	{ stackId: 'stack_backup_321', projectId: 'proj_syncthing', role: 'Continuous Device Sync', position: 4 },
	{ stackId: 'stack_backup_321', projectId: 'proj_ntfy', role: 'Failure Alerts', position: 5 },

	// 17. Low-Latency LAN Game Stream
	{ stackId: 'stack_game_stream', projectId: 'proj_sunshine', role: 'HEVC/AV1 Stream Host', position: 1 },
	{ stackId: 'stack_game_stream', projectId: 'proj_kodi', role: 'Living Room Media Hub', position: 2 },
	{ stackId: 'stack_game_stream', projectId: 'proj_scrcpy', role: 'Phone Screen Mirror', position: 3 },
	{ stackId: 'stack_game_stream', projectId: 'proj_tailscale', role: 'Remote LAN Tunnel', position: 4 },

	// 18. GPU Terminal Dev Suite
	{ stackId: 'stack_terminal_dev', projectId: 'proj_kitty', role: 'GPU Terminal', position: 1 },
	{ stackId: 'stack_terminal_dev', projectId: 'proj_foot', role: 'Ultra-Light Fallback', position: 2 },
	{ stackId: 'stack_terminal_dev', projectId: 'proj_tmux', role: 'Session Multiplexer', position: 3 },
	{ stackId: 'stack_terminal_dev', projectId: 'proj_micro', role: 'Terminal Editor', position: 4 },
	{ stackId: 'stack_terminal_dev', projectId: 'proj_lazygit', role: 'Git TUI', position: 5 },
	{ stackId: 'stack_terminal_dev', projectId: 'proj_lazydocker', role: 'Docker TUI', position: 6 },

	// 19. DeGoogled Search & Reader
	{ stackId: 'stack_privacy_search', projectId: 'proj_searxng', role: 'Private Metasearch', position: 1 },
	{ stackId: 'stack_privacy_search', projectId: 'proj_freshrss', role: 'RSS Aggregator', position: 2 },
	{ stackId: 'stack_privacy_search', projectId: 'proj_linkding', role: 'Bookmark Manager', position: 3 },
	{ stackId: 'stack_privacy_search', projectId: 'proj_shlink', role: 'Private URL Shortener', position: 4 },
	{ stackId: 'stack_privacy_search', projectId: 'proj_adguard_home', role: 'Tracker Blocker', position: 5 },

	// 20. Private Budget & Bills Stack
	{ stackId: 'stack_finance_home', projectId: 'proj_actual_budget', role: 'Envelope Budgeting', position: 1 },
	{ stackId: 'stack_finance_home', projectId: 'proj_wallos', role: 'Subscription Tracker', position: 2 },
	{ stackId: 'stack_finance_home', projectId: 'proj_paperless_ngx', role: 'Bill & Receipt Archive', position: 3 },
	{ stackId: 'stack_finance_home', projectId: 'proj_mealie', role: 'Grocery & Meal Planning', position: 4 },
	{ stackId: 'stack_finance_home', projectId: 'proj_vaultwarden', role: 'Financial Vault', position: 5 }
];

export async function seedLivingEcosystem(db: LibSQLDatabase<typeof schema>) {
	const now = new Date();

	// Bidirectional Alternatives
	for (const pair of ALTERNATIVE_PAIRS) {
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

	// Complete Stack Component Links
	for (const item of STACK_ITEMS_SEED) {
		const slugKey = `${item.stackId}_${item.projectId}`;
		await db
			.insert(stackItems)
			.values({
				id: `si_${slugKey}`,
				stackId: item.stackId,
				projectId: item.projectId,
				role: item.role,
				sortOrder: item.position
			})
			.onConflictDoUpdate({
				target: stackItems.id,
				set: { sortOrder: item.position, role: item.role }
			});
	}

	return {
		alternativeEdges: ALTERNATIVE_PAIRS.length * 2,
		stackLinks: STACK_ITEMS_SEED.length
	};
}
