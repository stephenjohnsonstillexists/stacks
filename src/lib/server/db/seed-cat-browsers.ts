import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import * as schema from './schema';
import { projectAlternatives, projectForks, projects, stackItems, stacks } from './schema';

interface BrowserProject {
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

const BROWSER_PROJECTS: BrowserProject[] = [
	// === Desktop Browsers ===
	{
		id: 'proj_firefox',
		slug: 'firefox',
		name: 'Mozilla Firefox',
		tagline: 'Independent open-source Gecko browser keeping the web from turning into a Chromium monopoly.',
		description:
			'Full uBlock Origin Manifest V2 support, Multi-Account Containers, deep about:config tuning, and native Wayland support.',
		sourceUrl: 'https://hg.mozilla.org/mozilla-central',
		homepageUrl: 'https://www.mozilla.org/firefox/',
		creatorName: 'Mozilla',
		creatorUrl: 'https://www.mozilla.org',
		submittedById: 'user_founder',
		license: 'MPL-2.0',
		tags: ['browser', 'gecko', 'open-source', 'containers'],
		platforms: ['linux', 'macos', 'windows', 'android', 'ios', 'freebsd'],
		hardwareNotes: 'Native VAAPI hardware video decode on Linux and Metal on macOS.',
		installEasy: 'yay -S --needed firefox',
		recommendCount: 55,
		visibilityCount: 18,
		loveCount: 58,
		downloadsCount: 4620,
		hoursOld: 6
	},
	{
		id: 'proj_zen_browser',
		slug: 'zen-browser',
		name: 'Zen Browser',
		tagline: 'Sleek, open-source Firefox-based browser with vertical tabs, split views, and zero corporate bloat.',
		description:
			'Brings Arc-style workspaces, compact sidebar mode, and Glance previews onto a privacy-respecting Gecko engine.',
		sourceUrl: 'https://github.com/zen-browser/desktop',
		homepageUrl: 'https://zen-browser.app',
		creatorName: 'Zen Browser Team',
		creatorUrl: 'https://github.com/zen-browser',
		submittedById: 'user_mira',
		license: 'MPL-2.0',
		tags: ['browser', 'firefox-fork', 'vertical-tabs', 'privacy'],
		platforms: ['linux', 'macos', 'windows'],
		hardwareNotes: 'Native Wayland/GTK and Apple Silicon builds.',
		installEasy: 'yay -S --needed zen-browser-bin',
		recommendCount: 54,
		visibilityCount: 38,
		loveCount: 65,
		downloadsCount: 2840,
		hoursOld: 2
	},
	{
		id: 'proj_floorp',
		slug: 'floorp',
		name: 'Floorp',
		tagline: 'Highly customizable Firefox fork with workspaces, split view, and built-in web panels.',
		description:
			'Japanese community Firefox ESR fork blending Vivaldi-like customization with Gecko privacy and zero telemetry.',
		sourceUrl: 'https://github.com/Floorp-Projects/Floorp',
		homepageUrl: 'https://floorp.app',
		creatorName: 'Ablaze / Floorp Projects',
		creatorUrl: 'https://github.com/Floorp-Projects',
		submittedById: 'user_mira',
		license: 'MPL-2.0',
		tags: ['browser', 'firefox-fork', 'workspaces', 'customizable'],
		platforms: ['linux', 'macos', 'windows'],
		hardwareNotes: 'Cross-platform desktop builds.',
		installEasy: 'yay -S --needed floorp-bin',
		recommendCount: 36,
		visibilityCount: 22,
		loveCount: 41,
		downloadsCount: 1420,
		hoursOld: 7
	},
	{
		id: 'proj_mullvad_browser',
		slug: 'mullvad-browser',
		name: 'Mullvad Browser',
		tagline: 'Anti-fingerprinting Firefox fork built with the Tor Project for VPN users.',
		description:
			'Ships with Tor Browser fingerprint resistance, uBlock Origin, and stateless private browsing by default without Tor network latency.',
		sourceUrl: 'https://github.com/mullvad/mullvad-browser',
		homepageUrl: 'https://mullvad.net/en/browser',
		creatorName: 'Mullvad & Tor Project',
		creatorUrl: 'https://github.com/mullvad',
		submittedById: 'user_vex',
		license: 'MPL-2.0',
		tags: ['browser', 'anti-fingerprint', 'privacy', 'vpn'],
		platforms: ['linux', 'macos', 'windows'],
		hardwareNotes: 'Best paired with a WireGuard VPN or clean proxy.',
		installEasy: 'yay -S --needed mullvad-browser-bin',
		recommendCount: 44,
		visibilityCount: 26,
		loveCount: 48,
		downloadsCount: 1790,
		hoursOld: 5
	},
	{
		id: 'proj_tor_browser',
		slug: 'tor-browser',
		name: 'Tor Browser',
		tagline: 'Gold-standard onion-routed browser for maximum network anonymity and censorship resistance.',
		description:
			'Routes traffic through three encrypted volunteer relays with strict fingerprinting isolation and .onion site support.',
		sourceUrl: 'https://gitlab.torproject.org/tpo/applications/tor-browser',
		homepageUrl: 'https://www.torproject.org',
		creatorName: 'The Tor Project',
		creatorUrl: 'https://www.torproject.org',
		submittedById: 'user_vex',
		license: 'MPL-2.0',
		tags: ['browser', 'tor', 'anonymity', 'privacy'],
		platforms: ['linux', 'macos', 'windows', 'android'],
		hardwareNotes: 'Self-contained bundle; runs cleanly on Linux, macOS, Windows, and Android.',
		installEasy: 'yay -S --needed torbrowser-launcher',
		recommendCount: 49,
		visibilityCount: 20,
		loveCount: 51,
		downloadsCount: 2940,
		hoursOld: 10
	},
	{
		id: 'proj_waterfox',
		slug: 'waterfox',
		name: 'Waterfox',
		tagline: 'Telemetry-free Firefox fork balancing speed, privacy, and classic power-user tweaks.',
		description:
			'Strips Pocket, telemetry, and Mozilla ads while supporting vertical tabs, Oblivious DNS, and unsigned extensions.',
		sourceUrl: 'https://github.com/BrowserWorks/Waterfox',
		homepageUrl: 'https://www.waterfox.net',
		creatorName: 'BrowserWorks',
		creatorUrl: 'https://github.com/BrowserWorks',
		submittedById: 'user_kade',
		license: 'MPL-2.0',
		tags: ['browser', 'firefox-fork', 'privacy', 'desktop'],
		platforms: ['linux', 'macos', 'windows', 'android'],
		hardwareNotes: 'x86_64 and ARM64 desktop + Android builds.',
		installEasy: 'yay -S --needed waterfox-bin',
		recommendCount: 28,
		visibilityCount: 15,
		loveCount: 30,
		downloadsCount: 1180,
		hoursOld: 14
	},
	{
		id: 'proj_ungoogled_chromium',
		slug: 'ungoogled-chromium',
		name: 'Ungoogled Chromium',
		tagline: 'Pure Chromium with every Google background call, telemetry hook, and binary blob ripped out.',
		description:
			'Gives you Blink rendering speed and web-app compatibility with zero Google account nagging or background phone-home.',
		sourceUrl: 'https://github.com/ungoogled-software/ungoogled-chromium',
		creatorName: 'ungoogled-software',
		creatorUrl: 'https://github.com/ungoogled-software',
		submittedById: 'user_vex',
		license: 'BSD-3-Clause',
		tags: ['browser', 'chromium', 'degoogled', 'privacy'],
		platforms: ['linux', 'macos', 'windows'],
		hardwareNotes: 'Available via AUR, Flatpak, Homebrew, and Windows builds.',
		installEasy: 'yay -S --needed ungoogled-chromium-bin',
		recommendCount: 47,
		visibilityCount: 25,
		loveCount: 52,
		downloadsCount: 2210,
		hoursOld: 5
	},
	{
		id: 'proj_helium_browser',
		slug: 'helium-browser',
		name: 'Helium Browser',
		tagline: 'Ultra-fast, de-bloated, privacy-first Chromium browser built for clean daily driving.',
		description:
			'Strips Chromium down to crisp, minimal UI with native ad/tracker blocking and zero crypto or AI sidebar clutter.',
		sourceUrl: 'https://github.com/imputnet/helium',
		homepageUrl: 'https://helium.computer',
		creatorName: 'imputnet',
		creatorUrl: 'https://github.com/imputnet',
		submittedById: 'user_founder',
		license: 'GPL-3.0',
		tags: ['browser', 'chromium', 'minimal', 'privacy'],
		platforms: ['linux', 'macos', 'windows'],
		hardwareNotes: 'Fast startup and low tab overhead on Wayland and macOS.',
		installEasy: 'yay -S --needed helium-browser-bin',
		recommendCount: 42,
		visibilityCount: 31,
		loveCount: 49,
		downloadsCount: 1580,
		hoursOld: 3
	},
	{
		id: 'proj_thorium',
		slug: 'thorium-browser',
		name: 'Thorium',
		tagline: 'Compiler-optimized AVX2/SSE4 Chromium fork tuned aggressively for raw browser speed.',
		description:
			'Built with PGO, LTO, and modern CPU instruction flags plus VAAPI and HEVC patches out of the box.',
		sourceUrl: 'https://github.com/Alex313031/thorium',
		homepageUrl: 'https://thorium.rocks',
		creatorName: 'Alex313031',
		creatorUrl: 'https://github.com/Alex313031',
		submittedById: 'user_founder',
		license: 'BSD-3-Clause',
		tags: ['browser', 'chromium', 'avx2', 'fast'],
		platforms: ['linux', 'macos', 'windows', 'android'],
		hardwareNotes: 'Ships AVX2/SSE4 builds for modern x86_64 CPUs + Raspberry Pi ARM64.',
		installEasy: 'yay -S --needed thorium-browser-bin',
		recommendCount: 35,
		visibilityCount: 21,
		loveCount: 39,
		downloadsCount: 1640,
		hoursOld: 8
	},
	{
		id: 'proj_vivaldi',
		slug: 'vivaldi',
		name: 'Vivaldi',
		tagline: 'Power-user Chromium browser with two-level tab stacking, split tiling, mouse gestures, and RSS.',
		description:
			'Built by original Opera co-founders for people who keep 80 tabs open and want total UI layout control.',
		sourceUrl: 'https://vivaldi.com/source/',
		homepageUrl: 'https://vivaldi.com',
		creatorName: 'Vivaldi Technologies',
		creatorUrl: 'https://vivaldi.com',
		submittedById: 'user_kade',
		license: 'Proprietary (Source-Available UI)',
		tags: ['browser', 'power-user', 'tab-tiling', 'rss'],
		platforms: ['linux', 'macos', 'windows', 'android', 'ios'],
		hardwareNotes: 'Cross-platform with encrypted sync.',
		installEasy: 'yay -S --needed vivaldi',
		recommendCount: 40,
		visibilityCount: 17,
		loveCount: 44,
		downloadsCount: 2120,
		hoursOld: 11
	},
	{
		id: 'proj_ladybird',
		slug: 'ladybird-browser',
		name: 'Ladybird',
		tagline: 'Brand-new, truly independent open-source browser engine written from scratch (zero Blink or Gecko).',
		description:
			'Non-profit browser project building a clean modern web engine from the ground up to break the browser engine duopoly.',
		sourceUrl: 'https://github.com/LadybirdBrowser/ladybird',
		homepageUrl: 'https://ladybird.org',
		creatorName: 'Ladybird Browser Initiative',
		creatorUrl: 'https://github.com/LadybirdBrowser',
		submittedById: 'user_vex',
		license: 'BSD-2-Clause',
		tags: ['browser', 'engine', 'independent', 'cpp'],
		platforms: ['linux', 'macos', 'freebsd'],
		hardwareNotes: 'Active alpha/pre-beta; build from source to follow progress.',
		installManual: 'git clone https://github.com/LadybirdBrowser/ladybird && ./Meta/ladybird.py run',
		recommendCount: 46,
		visibilityCount: 36,
		loveCount: 57,
		downloadsCount: 1490,
		hoursOld: 2
	},
	{
		id: 'proj_servo',
		slug: 'servo-engine',
		name: 'Servo',
		tagline: 'Parallel, memory-safe Rust web rendering engine built for embedded and next-gen browsers.',
		description:
			'Linux Foundation Europe project pushing multi-core Rust layout and WebGPU rendering.',
		sourceUrl: 'https://github.com/servo/servo',
		homepageUrl: 'https://servo.org',
		creatorName: 'Servo Contributors',
		creatorUrl: 'https://github.com/servo',
		submittedById: 'user_vex',
		license: 'MPL-2.0',
		tags: ['browser', 'engine', 'rust', 'parallel'],
		platforms: ['linux', 'macos', 'windows', 'android'],
		hardwareNotes: 'Nightly demos available for Linux, macOS, Windows, and Android.',
		installManual: 'Download nightly builds from https://servo.org/download/',
		recommendCount: 31,
		visibilityCount: 24,
		loveCount: 36,
		downloadsCount: 890,
		hoursOld: 9
	},
	{
		id: 'proj_qutebrowser',
		slug: 'qutebrowser',
		name: 'qutebrowser',
		tagline: 'Minimalist keyboard-driven browser with link hints and zero mouse required.',
		description:
			'Built on Python and QtWebEngine with built-in adblocking, command mode, and scriptable Python config.',
		sourceUrl: 'https://github.com/qutebrowser/qutebrowser',
		homepageUrl: 'https://qutebrowser.org',
		creatorName: 'Florian Bruhin',
		creatorUrl: 'https://github.com/The-Compiler',
		submittedById: 'user_vex',
		license: 'GPL-3.0',
		tags: ['browser', 'keyboard', 'minimal', 'wayland'],
		platforms: ['linux', 'macos', 'windows', 'freebsd'],
		hardwareNotes: 'Pairs naturally with tiling Wayland compositors like Hyprland.',
		installEasy: 'yay -S --needed qutebrowser',
		recommendCount: 39,
		visibilityCount: 20,
		loveCount: 44,
		downloadsCount: 1520,
		hoursOld: 8
	},
	{
		id: 'proj_nyxt',
		slug: 'nyxt-browser',
		name: 'Nyxt',
		tagline: 'Infinitely hackable Common Lisp browser for power users who want programmable browsing.',
		description:
			'Fuzzy-search tabs, multi-buffer operations, built-in automation, and Emacs/CUA/Vim keybindings.',
		sourceUrl: 'https://github.com/atlas-engineer/nyxt',
		homepageUrl: 'https://nyxt-browser.com',
		creatorName: 'Atlas Engineer',
		creatorUrl: 'https://github.com/atlas-engineer',
		submittedById: 'user_vex',
		license: 'BSD-3-Clause',
		tags: ['browser', 'lisp', 'keyboard', 'hackable'],
		platforms: ['linux', 'macos', 'freebsd'],
		hardwareNotes: 'WebKitGTK/Electron backend on Linux and FreeBSD.',
		installEasy: 'yay -S --needed nyxt',
		recommendCount: 25,
		visibilityCount: 18,
		loveCount: 29,
		downloadsCount: 740,
		hoursOld: 12
	},
	{
		id: 'proj_orion',
		slug: 'orion-browser',
		name: 'Orion Browser',
		tagline: 'Fast native WebKit browser for macOS and iOS with zero telemetry and Chrome/Firefox extensions.',
		description:
			'Built by Kagi for Apple hardware: Safari battery life with native vertical tabs and uBlock Origin support.',
		sourceUrl: 'https://browser.kagi.com',
		homepageUrl: 'https://browser.kagi.com',
		creatorName: 'Kagi',
		creatorUrl: 'https://kagi.com',
		submittedById: 'user_mira',
		license: 'Proprietary (Free)',
		tags: ['browser', 'webkit', 'macos', 'ios'],
		platforms: ['macos', 'ios'],
		hardwareNotes: 'Native Apple Silicon and iOS WebKit.',
		installEasy: 'brew install --cask orion',
		recommendCount: 38,
		visibilityCount: 23,
		loveCount: 43,
		downloadsCount: 1480,
		hoursOld: 7
	},
	{
		id: 'proj_chrome',
		slug: 'google-chrome',
		name: 'Google Chrome',
		tagline: 'Ubiquitous Blink browser with best-in-class DevTools and CDP automation support.',
		description:
			'The compatibility baseline for web development, WebGPU, and Chrome DevTools Protocol agent workflows.',
		sourceUrl: 'https://www.google.com/chrome/',
		homepageUrl: 'https://www.google.com/chrome/',
		creatorName: 'Google',
		creatorUrl: 'https://www.google.com',
		submittedById: 'user_founder',
		license: 'Proprietary (Free)',
		tags: ['browser', 'chromium', 'devtools', 'cdp'],
		platforms: ['linux', 'macos', 'windows', 'android', 'ios'],
		hardwareNotes: 'Hardware acceleration across all major desktop and mobile GPUs.',
		installEasy: 'yay -S --needed google-chrome',
		recommendCount: 34,
		visibilityCount: 11,
		loveCount: 29,
		downloadsCount: 4850,
		hoursOld: 18
	},

	// === Mobile Browsers ===
	{
		id: 'proj_fennec_fdroid',
		slug: 'fennec-fdroid',
		name: 'Fennec F-Droid',
		tagline: 'De-bloated F-Droid Firefox for Android with full uBlock Origin and custom about:config proxies.',
		description:
			'Strips proprietary telemetry and Google Play Services while keeping full extension support and manual proxy config (ideal for I2P and homelab tunnels).',
		sourceUrl: 'https://gitlab.com/relan/fennecbuild',
		homepageUrl: 'https://f-droid.org/packages/org.mozilla.fennec_fdroid/',
		creatorName: 'F-Droid / relan',
		creatorUrl: 'https://f-droid.org',
		submittedById: 'user_founder',
		license: 'MPL-2.0',
		tags: ['android', 'firefox', 'fdroid', 'i2p'],
		platforms: ['android'],
		hardwareNotes: 'Install via F-Droid on Android.',
		installManual: 'Install Fennec F-Droid from https://f-droid.org/packages/org.mozilla.fennec_fdroid/',
		recommendCount: 42,
		visibilityCount: 24,
		loveCount: 48,
		downloadsCount: 1680,
		hoursOld: 4
	},
	{
		id: 'proj_cromite',
		slug: 'cromite',
		name: 'Cromite',
		tagline: 'Privacy-hardened Chromium fork (successor to Bromite) with native adblocking on Android and desktop.',
		description:
			'Fast Chromium speed with built-in ad/tracker filters, fingerprint hardening, and zero Google sync bloat.',
		sourceUrl: 'https://github.com/uazo/cromite',
		creatorName: 'uazo',
		creatorUrl: 'https://github.com/uazo',
		submittedById: 'user_vex',
		license: 'GPL-3.0',
		tags: ['android', 'chromium', 'privacy', 'adblock'],
		platforms: ['android', 'linux', 'windows'],
		hardwareNotes: 'Available via GitHub Releases and F-Droid repo.',
		installManual: 'Download APK or desktop build from https://github.com/uazo/cromite/releases',
		recommendCount: 41,
		visibilityCount: 27,
		loveCount: 46,
		downloadsCount: 1790,
		hoursOld: 5
	},
	{
		id: 'proj_ironfox',
		slug: 'ironfox',
		name: 'IronFox',
		tagline: 'Hardened, privacy-focused Firefox fork for Android (community successor to Mull).',
		description:
			'Applies Arkenfox-inspired hardening, removes Mozilla telemetry, and supports uBlock Origin out of the box.',
		sourceUrl: 'https://gitlab.com/ironfox-oss/IronFox',
		creatorName: 'IronFox OSS',
		creatorUrl: 'https://gitlab.com/ironfox-oss',
		submittedById: 'user_vex',
		license: 'MPL-2.0',
		tags: ['android', 'firefox-fork', 'hardened', 'privacy'],
		platforms: ['android'],
		hardwareNotes: 'Install via F-Droid repo or Obtainium on Android.',
		installManual: 'Install from https://gitlab.com/ironfox-oss/IronFox/-/releases',
		recommendCount: 33,
		visibilityCount: 25,
		loveCount: 39,
		downloadsCount: 1120,
		hoursOld: 4
	},
	{
		id: 'proj_vanadium',
		slug: 'vanadium-browser',
		name: 'Vanadium',
		tagline: 'Security-hardened Chromium browser and WebView built by the GrapheneOS team.',
		description:
			'Ships hardened memory allocators, strict site isolation, and exploit mitigations for Android security purists.',
		sourceUrl: 'https://github.com/GrapheneOS/Vanadium',
		homepageUrl: 'https://grapheneos.org/usage#web-browsing',
		creatorName: 'GrapheneOS',
		creatorUrl: 'https://github.com/GrapheneOS',
		submittedById: 'user_vex',
		license: 'BSD-3-Clause',
		tags: ['android', 'grapheneos', 'security', 'chromium'],
		platforms: ['android'],
		hardwareNotes: 'Preinstalled on GrapheneOS; hardened Chromium WebView.',
		installManual: 'Included on GrapheneOS or via GrapheneOS Apps repository.',
		recommendCount: 36,
		visibilityCount: 19,
		loveCount: 38,
		downloadsCount: 1240,
		hoursOld: 10
	},

	// === Terminal & Text Browsers ===
	{
		id: 'proj_lynx',
		slug: 'lynx-browser',
		name: 'Lynx',
		tagline: 'Legendary pure-text terminal browser for zero-JS reading over SSH.',
		description:
			'Loads documentation, news, and plain HTML pages instantaneously inside any terminal with zero ads or JavaScript.',
		sourceUrl: 'https://invisible-island.net/lynx/',
		homepageUrl: 'https://lynx.invisible-island.net/',
		creatorName: 'Thomas Dickey & Lynx Contributors',
		creatorUrl: 'https://invisible-island.net',
		submittedById: 'user_vex',
		license: 'GPL-2.0',
		tags: ['terminal', 'browser', 'text-only', 'ssh'],
		platforms: ['linux', 'macos', 'windows', 'freebsd', 'android'],
		hardwareNotes: 'Tiny C binary; uses ~4 MB RAM.',
		installEasy: 'yay -S --needed lynx',
		recommendCount: 30,
		visibilityCount: 14,
		loveCount: 33,
		downloadsCount: 1290,
		hoursOld: 17
	},
	{
		id: 'proj_w3m',
		slug: 'w3m-browser',
		name: 'w3m',
		tagline: 'Fast terminal web browser and HTML pager with inline Sixel/Kitty image support.',
		description:
			'Renders HTML tables cleanly in the terminal and doubles as a fast pager for terminal email clients like aerc.',
		sourceUrl: 'https://github.com/tats/w3m',
		creatorName: 'Akinori Ito & tats',
		creatorUrl: 'https://github.com/tats',
		submittedById: 'user_founder',
		license: 'MIT',
		tags: ['terminal', 'browser', 'pager', 'aerc'],
		platforms: ['linux', 'macos', 'freebsd', 'android'],
		hardwareNotes: 'Tiny C binary; great companion for aerc and mutt.',
		installEasy: 'yay -S --needed w3m',
		recommendCount: 24,
		visibilityCount: 13,
		loveCount: 26,
		downloadsCount: 840,
		hoursOld: 16
	},

	// === Browser Extensions, Search & Disposable Containers ===
	{
		id: 'proj_ublock_origin',
		slug: 'ublock-origin',
		name: 'uBlock Origin',
		tagline: 'The undisputed, zero-bullshit open-source ad, tracker, and malware blocker.',
		description:
			'Light on CPU and RAM, zero "acceptable ads" payola, custom cosmetic filters, and full dynamic rule blocking.',
		sourceUrl: 'https://github.com/gorhill/uBlock',
		creatorName: 'Raymond Hill (gorhill)',
		creatorUrl: 'https://github.com/gorhill',
		submittedById: 'user_founder',
		license: 'GPL-3.0',
		tags: ['extension', 'adblock', 'privacy', 'essential'],
		platforms: ['linux', 'macos', 'windows', 'android', 'web'],
		hardwareNotes: 'Full MV2 version runs best on Firefox, Zen, LibreWolf, Floorp, and Fennec.',
		installManual: 'Install from Firefox Add-ons (AMO) or GitHub Releases.',
		recommendCount: 74,
		visibilityCount: 31,
		loveCount: 86,
		downloadsCount: 5940,
		hoursOld: 1
	},
	{
		id: 'proj_dark_reader',
		slug: 'dark-reader',
		name: 'Dark Reader',
		tagline: 'Open-source real-time dark mode engine for every blinding white website left on earth.',
		description:
			'Generates clean, high-contrast dark themes on the fly with per-site toggles and zero tracking.',
		sourceUrl: 'https://github.com/darkreader/darkreader',
		homepageUrl: 'https://darkreader.org',
		creatorName: 'Alexander Shutov',
		creatorUrl: 'https://github.com/darkreader',
		submittedById: 'user_mira',
		license: 'MIT',
		tags: ['extension', 'dark-mode', 'accessibility', 'web'],
		platforms: ['linux', 'macos', 'windows', 'android', 'ios', 'web'],
		hardwareNotes: 'Works on Firefox, Chromium, Safari, and mobile browsers.',
		installManual: 'Install from Firefox Add-ons, Chrome Web Store, or Safari.',
		recommendCount: 52,
		visibilityCount: 20,
		loveCount: 61,
		downloadsCount: 3720,
		hoursOld: 6
	},
	{
		id: 'proj_sponsorblock',
		slug: 'sponsorblock',
		name: 'SponsorBlock',
		tagline: 'Crowdsourced open-source extension that automatically skips in-video YouTube sponsor reads.',
		description:
			'Skips baked-in VPN ads, intros, outros, and filler segments seamlessly in browsers, Kodi, and mobile clients.',
		sourceUrl: 'https://github.com/ajayyy/SponsorBlock',
		homepageUrl: 'https://sponsor.ajay.app',
		creatorName: 'Ajay Ramachandran',
		creatorUrl: 'https://github.com/ajayyy',
		submittedById: 'user_founder',
		license: 'LGPL-3.0',
		tags: ['extension', 'youtube', 'open-source', 'quality-of-life'],
		platforms: ['linux', 'macos', 'windows', 'android', 'ios', 'web'],
		hardwareNotes: 'Zero overhead browser extension + API for Kodi/mpv.',
		installManual: 'Install from https://sponsor.ajay.app',
		recommendCount: 58,
		visibilityCount: 26,
		loveCount: 69,
		downloadsCount: 4120,
		hoursOld: 3
	},
	{
		id: 'proj_privacy_badger',
		slug: 'privacy-badger',
		name: 'Privacy Badger',
		tagline: 'EFF algorithmic tracker blocker that automatically blocks domains caught spying across sites.',
		description:
			'Zero corporate allowlists; learns tracking behavior dynamically and sends Global Privacy Control headers.',
		sourceUrl: 'https://github.com/EFForg/privacybadger',
		homepageUrl: 'https://privacybadger.org',
		creatorName: 'Electronic Frontier Foundation (EFF)',
		creatorUrl: 'https://github.com/EFForg',
		submittedById: 'user_vex',
		license: 'GPL-3.0',
		tags: ['extension', 'privacy', 'eff', 'trackers'],
		platforms: ['linux', 'macos', 'windows', 'android', 'web'],
		hardwareNotes: 'Works on Firefox, Chromium, and Firefox Android.',
		installManual: 'Install from https://privacybadger.org',
		recommendCount: 37,
		visibilityCount: 15,
		loveCount: 39,
		downloadsCount: 2140,
		hoursOld: 13
	},
	{
		id: 'proj_kasm',
		slug: 'kasm-workspaces',
		name: 'Kasm Workspaces',
		tagline: 'Self-hosted disposable containerized browsers streamed straight to your tab and wiped on close.',
		description:
			'Open sketchy links or isolated profiles inside ephemeral Docker Chrome/Firefox/Tor containers with zero host risk.',
		sourceUrl: 'https://github.com/kasmtech/workspaces-images',
		homepageUrl: 'https://kasmweb.com',
		creatorName: 'Kasm Technologies',
		creatorUrl: 'https://github.com/kasmtech',
		submittedById: 'user_kade',
		license: 'MIT (Images) / Community Edition',
		tags: ['browser', 'containers', 'isolation', 'security'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: '4+ GB RAM Docker host (x86_64 or arm64).',
		installRecommended: 'Deploy Kasm Workspaces Community Edition via Docker on a dedicated homelab node.',
		recommendCount: 39,
		visibilityCount: 24,
		loveCount: 43,
		downloadsCount: 1540,
		hoursOld: 7
	},
	{
		id: 'proj_4get',
		slug: '4get-search',
		name: '4get',
		tagline: 'Blazing-fast, zero-JavaScript, self-hosted metasearch engine that works on clearnet, Tor, and I2P.',
		description:
			'No bloat, no CAPTCHA hell, instant plain-HTML search across multiple engines in a tiny container.',
		sourceUrl: 'https://git.lolcat.ca/lolcat/4get',
		homepageUrl: 'https://4get.ca',
		creatorName: 'lolcat',
		creatorUrl: 'https://git.lolcat.ca/lolcat',
		submittedById: 'user_founder',
		license: 'WTFPL',
		tags: ['search', 'zero-js', 'i2p', 'self-hosted'],
		platforms: ['linux', 'docker', 'web'],
		hardwareNotes: 'Tiny PHP/Docker footprint; works effortlessly over Tor and I2P.',
		installRecommended: `services:
  fourget:
    image: luuul/4get:latest
    restart: unless-stopped
    ports:
      - "127.0.0.1:8088:80"`,
		recommendCount: 34,
		visibilityCount: 25,
		loveCount: 40,
		downloadsCount: 1020,
		hoursOld: 5
	}
];

const BROWSER_STACKS = [
	{
		id: 'stack_hardened_browsers',
		slug: 'degoogled-hardened-browser-suite',
		name: 'De-Googled Hardened Browser Suite',
		purpose: 'Zero-telemetry daily browsing with vertical tabs, full MV2 uBlock Origin, anti-fingerprinting, and private search.',
		description:
			'Pairs Zen Browser (daily driver), LibreWolf/Mullvad Browser (hardened sessions), uBlock Origin, Dark Reader, SponsorBlock, and self-hosted SearXNG.',
		tier: 'official' as const,
		substackId: 'sub_browsers',
		createdById: 'user_vex',
		installGuide: 'Install Zen Browser + LibreWolf (or Mullvad Browser), add uBlock Origin + Dark Reader + SponsorBlock, and set SearXNG as your default search engine.',
		recommendCount: 53,
		visibilityCount: 34,
		loveCount: 61,
		downloadsCount: 2180,
		usedInLabsCount: 39,
		hoursOld: 2,
		items: [
			{ projectId: 'proj_zen_browser', role: 'Daily Driver Browser' },
			{ projectId: 'proj_librewolf', role: 'Hardened Gecko Browser' },
			{ projectId: 'proj_mullvad_browser', role: 'Anti-Fingerprint VPN Browser' },
			{ projectId: 'proj_ublock_origin', role: 'Ad & Tracker Blocker' },
			{ projectId: 'proj_dark_reader', role: 'Universal Dark Mode' },
			{ projectId: 'proj_sponsorblock', role: 'Sponsor Skipper' },
			{ projectId: 'proj_searxng', role: 'Self-Hosted Search' }
		]
	},
	{
		id: 'stack_mobile_disposable_web',
		slug: 'mobile-disposable-browser-kit',
		name: 'Mobile & Disposable Browser Privacy Kit',
		purpose: 'Ad-free Android browsing, isolated I2P/Tor sessions, and self-hosted disposable browser containers.',
		description:
			'Combines Fennec F-Droid, Cromite, Kasm Workspaces, 4get, Redlib, and i2pd for completely segregated web browsing.',
		tier: 'community' as const,
		substackId: 'sub_browsers',
		createdById: 'user_founder',
		installGuide: 'Run Fennec F-Droid + Cromite on Android, self-host Kasm Workspaces + 4get + Redlib on your homelab, and route I2P sessions through i2pd.',
		recommendCount: 39,
		visibilityCount: 27,
		loveCount: 45,
		downloadsCount: 1340,
		usedInLabsCount: 21,
		hoursOld: 3,
		items: [
			{ projectId: 'proj_fennec_fdroid', role: 'Android Gecko Browser' },
			{ projectId: 'proj_cromite', role: 'Android Chromium Browser' },
			{ projectId: 'proj_kasm', role: 'Disposable Container Browser' },
			{ projectId: 'proj_4get', role: 'Zero-JS Metasearch' },
			{ projectId: 'proj_redlib', role: 'Private Reddit Frontend' },
			{ projectId: 'proj_i2pd', role: 'I2P Overlay Router' }
		]
	}
];

const BROWSER_ALT_PAIRS = [
	{
		id: 'zen_firefox',
		a: 'proj_zen_browser',
		b: 'proj_firefox',
		reasonAtoB: 'Upstream Mozilla stability, official mobile sync apps, and classic horizontal tab bar',
		reasonBtoA: 'Arc-like vertical tabs, split views, workspaces, and zero Pocket/ad clutter',
		upvotes: 52
	},
	{
		id: 'zen_floorp',
		a: 'proj_zen_browser',
		b: 'proj_floorp',
		reasonAtoB: 'Built on Firefox ESR with Vivaldi-style web sidebars and deep toolbar customization',
		reasonBtoA: 'Cleaner minimalist aesthetic, rapid upstream tracking, and Glance link previews',
		upvotes: 34
	},
	{
		id: 'librewolf_mullvad',
		a: 'proj_librewolf',
		b: 'proj_mullvad_browser',
		reasonAtoB: 'Tor-grade anti-fingerprinting uniformity designed specifically for VPN users',
		reasonBtoA: 'Easier daily driver persistence (optional login/cookie retention per site)',
		upvotes: 43
	},
	{
		id: 'mullvad_tor',
		a: 'proj_mullvad_browser',
		b: 'proj_tor_browser',
		reasonAtoB: 'Full 3-hop onion routing and .onion hidden service access for maximum anonymity',
		reasonBtoA: 'Full line-speed browsing over your VPN with Tor-grade fingerprint resistance',
		upvotes: 41
	},
	{
		id: 'ungoogled_brave',
		a: 'proj_ungoogled_chromium',
		b: 'proj_brave',
		reasonAtoB: 'Turnkey auto-updates, native Rust ad shields, mobile apps, and encrypted sync',
		reasonBtoA: 'Zero crypto/rewards/AI features and 100% stripped of Google background calls',
		upvotes: 46
	},
	{
		id: 'helium_thorium',
		a: 'proj_helium_browser',
		b: 'proj_thorium',
		reasonAtoB: 'Aggressive AVX2/SSE4 compiler optimizations and wide platform builds including Android',
		reasonBtoA: 'Cleaner, privacy-first UI stripped of Chromium clutter with built-in adblocking',
		upvotes: 31
	},
	{
		id: 'qutebrowser_nyxt',
		a: 'proj_qutebrowser',
		b: 'proj_nyxt',
		reasonAtoB: 'Infinitely programmable in Common Lisp with multi-buffer power workflows',
		reasonBtoA: 'Faster QtWebEngine (Chromium) site compatibility and crisp Vim-style link hints',
		upvotes: 28
	},
	{
		id: 'fennec_cromite',
		a: 'proj_fennec_fdroid',
		b: 'proj_cromite',
		reasonAtoB: 'Chromium process isolation and speed on Android with built-in adblocking',
		reasonBtoA: 'Full Firefox extension ecosystem (uBlock Origin, Dark Reader) + custom about:config proxies',
		upvotes: 37
	},
	{
		id: 'fennec_ironfox',
		a: 'proj_fennec_fdroid',
		b: 'proj_ironfox',
		reasonAtoB: 'Stricter Arkenfox-style privacy hardening enabled by default on Android',
		reasonBtoA: 'Closer to stock Firefox compatibility with fewer broken sites out of the box',
		upvotes: 29
	},
	{
		id: 'searxng_4get',
		a: 'proj_searxng',
		b: 'proj_4get',
		reasonAtoB: 'Zero-JavaScript plain HTML speed that flies over Tor and I2P with tiny RAM',
		reasonBtoA: '70+ engines, JSON API for AI agents, bangs, and rich category tabs',
		upvotes: 35
	},
	{
		id: 'ublock_privacybadger',
		a: 'proj_ublock_origin',
		b: 'proj_privacy_badger',
		reasonAtoB: 'Heuristic learning blocker from EFF requiring zero filter list maintenance',
		reasonBtoA: 'Complete cosmetic ad blocking, script filtering, and dynamic rules in one lightweight tool',
		upvotes: 44
	},
	{
		id: 'lynx_w3m',
		a: 'proj_lynx',
		b: 'proj_w3m',
		reasonAtoB: 'HTML table layout, mouse support, and inline Sixel/Kitty image rendering',
		reasonBtoA: 'Ultra-classic minimal text-only flow with decades of accessibility polish',
		upvotes: 23
	}
];

export async function seedCategoryBrowsers(db: LibSQLDatabase<typeof schema>) {
	const now = new Date();
	const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000);

	for (const p of BROWSER_PROJECTS) {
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
				substackId: 'sub_browsers',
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
	for (const s of BROWSER_STACKS) {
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

	for (const pair of BROWSER_ALT_PAIRS) {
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

	// Real Browser Fork Lineage
	const browserForks = [
		{
			id: 'fork_librewolf_firefox',
			upstreamProjectId: 'proj_firefox',
			forkProjectId: 'proj_librewolf',
			forkType: 'variant' as const,
			summary: 'Privacy-hardened community build of Firefox with telemetry stripped and uBlock preinstalled.'
		},
		{
			id: 'fork_zen_firefox',
			upstreamProjectId: 'proj_firefox',
			forkProjectId: 'proj_zen_browser',
			forkType: 'variant' as const,
			summary: 'Modern vertical-tab and workspace UI built on top of Gecko/Firefox.'
		},
		{
			id: 'fork_floorp_firefox',
			upstreamProjectId: 'proj_firefox',
			forkProjectId: 'proj_floorp',
			forkType: 'variant' as const,
			summary: 'Customizable Firefox ESR fork adding web panels, workspaces, and split views.'
		}
	];

	for (const f of browserForks) {
		await db
			.insert(projectForks)
			.values({ ...f, createdAt: now })
			.onConflictDoNothing();
	}

	return {
		projects: BROWSER_PROJECTS.length,
		stacks: BROWSER_STACKS.length,
		stackLinks,
		altEdges: BROWSER_ALT_PAIRS.length * 2
	};
}
