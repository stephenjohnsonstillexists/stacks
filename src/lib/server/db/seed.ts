import { db } from './index';
import {
	user,
	substacks,
	projects,
	stacks,
	stackItems,
	userStackEntries
} from './schema';

const now = new Date();

async function seed() {
	console.log('Seeding Stacks database...');

	// Founder profile ("The Stack")
	await db
		.insert(user)
		.values({
			id: 'user_founder',
			name: 'Stephen',
			username: 'oslo',
			email: 'hello@stacksapp.dev',
			emailVerified: true,
			bio: 'Building Stacks. Self-hosted homelab, Omarchy Linux, local AI agents, and custom control planes.',
			hardwareProfile: JSON.stringify({
				os: 'Omarchy (Arch Linux)',
				compositor: 'Hyprland / Wayland',
				hosts: ['Acer Laptop', 'Synology DS218+ NAS', 'Oracle ARM VM']
			}),
			stackVisibility: 'public',
			role: 'admin',
			trustScore: 100,
			createdAt: now,
			updatedAt: now
		})
		.onConflictDoNothing();

	// Initial Substacks
	const seedSubstacks = [
		{
			id: 'sub_agents',
			slug: 'agents',
			name: 'Agents & MCP',
			description: 'Autonomous coding agents, local orchestrators, and Model Context Protocol servers.'
		},
		{
			id: 'sub_homelab',
			slug: 'homelab',
			name: 'Homelab & Self-Hosting',
			description: 'Reverse proxies, media automation, monitoring, backups, and personal infrastructure.'
		},
		{
			id: 'sub_linux',
			slug: 'desktop-linux',
			name: 'Desktop Linux',
			description: 'Wayland compositors, terminals, launchers, and fast native Linux tooling.'
		},
		{
			id: 'sub_distros',
			slug: 'linux-distros',
			name: 'Linux Distros',
			description: 'DistroWatch-style discovery and real-world comparisons of modern Linux distributions.'
		},
		{
			id: 'sub_tiny',
			slug: 'tiny-tools',
			name: 'Tiny Engines & CLI',
			description: 'Single-binary utilities, Rust/Go/Zig tools, and zero-bloat replacements for heavy apps.'
		},
		{
			id: 'sub_voice',
			slug: 'voice-media',
			name: 'Voice, 3D & Media',
			description: 'Local STT/TTS, spatial interfaces, media pipelines, and generative tools.'
		}
	];

	for (const sub of seedSubstacks) {
		await db
			.insert(substacks)
			.values({
				...sub,
				isOfficial: true,
				createdById: 'user_founder',
				createdAt: now
			})
			.onConflictDoNothing();
	}

	// Seed Projects
	const seedProjects = [
		{
			id: 'proj_caddy',
			slug: 'caddy',
			name: 'Caddy',
			tagline: 'Fast, automatic-HTTPS reverse proxy with a dead-simple Caddyfile syntax.',
			description:
				'Caddy is a single-binary web server and reverse proxy written in Go with automatic TLS certificates and minimal configuration overhead.',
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
				'services:\n  caddy:\n    image: caddy:2-alpine\n    restart: unless-stopped\n    ports:\n      - "80:80"\n      - "443:443"\n    volumes:\n      - ./Caddyfile:/etc/caddy/Caddyfile:ro\n      - caddy_data:/data',
			recommendCount: 18,
			visibilityCount: 7,
			loveCount: 24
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
			submittedById: 'user_founder',
			license: 'Apache-2.0',
			tags: JSON.stringify(['sso', 'security', 'self-hosted', 'passkeys']),
			platforms: JSON.stringify(['linux', 'docker']),
			hardwareNotes: 'Low RAM footprint (~40 MB). Great for NAS or micro VMs.',
			installRecommended: 'docker pull authelia/authelia:latest',
			recommendCount: 14,
			visibilityCount: 9,
			loveCount: 16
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
			loveCount: 31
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
			loveCount: 15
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
			installEasy: 'docker run -d --name beszel -p 8090:8090 -v beszel_data:/beszel_data henrygd/beszel:latest',
			recommendCount: 19,
			visibilityCount: 14,
			loveCount: 20
		}
	];

	for (const proj of seedProjects) {
		await db
			.insert(projects)
			.values({
				...proj,
				createdAt: now,
				updatedAt: now
			})
			.onConflictDoNothing();
	}

	// Seed Purpose-Built Stack
	await db
		.insert(stacks)
		.values({
			id: 'stack_selfhost_baseline',
			slug: 'secure-self-hosting-baseline',
			name: 'Secure Self-Hosting Baseline',
			purpose: 'Expose internal homelab services safely with automatic TLS, SSO/2FA, and lightweight host monitoring.',
			description:
				'A minimal, battle-tested foundation that runs comfortably on a Synology NAS or 1 GB RAM VPS without heavy enterprise overhead.',
			tier: 'official',
			substackId: 'sub_homelab',
			createdById: 'user_founder',
			hardwareNotes: 'Runs on any x86_64 or ARM64 host with >= 512 MB RAM.',
			installGuide:
				'1. Deploy Caddy for automatic HTTPS.\n2. Wire Authelia forward_auth for SSO + TOTP.\n3. Add Beszel hub + agents for lightweight visibility.',
			recommendCount: 16,
			visibilityCount: 11,
			loveCount: 19,
			usedInLabsCount: 1,
			createdAt: now,
			updatedAt: now
		})
		.onConflictDoNothing();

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

	// Seed Founder's "The Stack"
	await db
		.insert(userStackEntries)
		.values({
			id: 'use_1',
			userId: 'user_founder',
			stackId: 'stack_selfhost_baseline',
			usageStatus: 'running',
			notes: 'Running on Synology DS218+ behind Tailscale and Caddy.',
			hardwareContext: 'Synology DS218+ (10 GB RAM)',
			createdAt: now,
			updatedAt: now
		})
		.onConflictDoNothing();

	console.log('Seed complete.');
}

seed()
	.then(() => process.exit(0))
	.catch((err) => {
		console.error('Seed failed:', err);
		process.exit(1);
	});
