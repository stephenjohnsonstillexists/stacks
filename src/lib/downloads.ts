export interface DirectDownloadInfo {
	url: string;
	label: string;
	kind: 'releases' | 'official-download' | 'fdroid' | 'packages';
}

/**
 * Curated official download pages for tools whose primary installers live on
 * official sites, ISO mirrors, or F-Droid rather than GitHub Releases.
 */
const OFFICIAL_DOWNLOAD_OVERRIDES: Record<string, DirectDownloadInfo> = {
	obsidian: { url: 'https://obsidian.md/download', label: 'Official Download', kind: 'official-download' },
	tailscale: { url: 'https://tailscale.com/download', label: 'Download Tailscale', kind: 'official-download' },
	freebsd: { url: 'https://www.freebsd.org/where/', label: 'Official ISOs', kind: 'official-download' },
	cachyos: { url: 'https://cachyos.org/download/', label: 'Download ISO', kind: 'official-download' },
	'linux-mint': { url: 'https://linuxmint.com/download.php', label: 'Download ISO', kind: 'official-download' },
	omarchy: { url: 'https://omarchy.org', label: 'Official Install', kind: 'official-download' },
	'proxmox-ve': { url: 'https://www.proxmox.com/en/downloads', label: 'Download ISO', kind: 'official-download' },
	opnsense: { url: 'https://opnsense.org/download/', label: 'Download Image', kind: 'official-download' },
	'truenas-scale': { url: 'https://www.truenas.com/download-truenas-scale/', label: 'Download ISO', kind: 'official-download' },
	ollama: { url: 'https://ollama.com/download', label: 'Download Ollama', kind: 'official-download' },
	bitwarden: { url: 'https://bitwarden.com/download/', label: 'Official Apps', kind: 'official-download' },
	brave: { url: 'https://brave.com/download/', label: 'Download Brave', kind: 'official-download' },
	librewolf: { url: 'https://librewolf.net/installation/', label: 'Install LibreWolf', kind: 'official-download' },
	anki: { url: 'https://apps.ankiweb.net/#downloads', label: 'Download Anki', kind: 'official-download' },
	orbstack: { url: 'https://orbstack.dev/download', label: 'Download macOS App', kind: 'official-download' },
	localsend: { url: 'https://localsend.org/download', label: 'Download Apps', kind: 'official-download' },
	termux: { url: 'https://f-droid.org/packages/com.termux/', label: 'F-Droid APK', kind: 'fdroid' },
	kodi: { url: 'https://kodi.tv/download/', label: 'Download Kodi', kind: 'official-download' },
	sqlite: { url: 'https://www.sqlite.org/download.html', label: 'Official Binaries', kind: 'official-download' },
	postgresql: { url: 'https://www.postgresql.org/download/', label: 'Download Postgres', kind: 'official-download' },
	duckdb: { url: 'https://duckdb.org/docs/installation/', label: 'Download CLI', kind: 'official-download' },
	wireguard: { url: 'https://www.wireguard.com/install/', label: 'Official Clients', kind: 'official-download' },
	jellyfin: { url: 'https://jellyfin.org/downloads/', label: 'Official Downloads', kind: 'official-download' },
	qbittorrent: { url: 'https://www.qbittorrent.org/download', label: 'Official Downloads', kind: 'official-download' },
	syncthing: { url: 'https://syncthing.net/downloads/', label: 'Official Binaries', kind: 'official-download' },
	rclone: { url: 'https://rclone.org/downloads/', label: 'Official Binaries', kind: 'official-download' },
	ghostty: { url: 'https://ghostty.org/download', label: 'Download Ghostty', kind: 'official-download' },
	zed: { url: 'https://zed.dev/download', label: 'Download Zed', kind: 'official-download' },
	'home-assistant': { url: 'https://www.home-assistant.io/installation/', label: 'Official Images', kind: 'official-download' },
	'qemu-kvm': { url: 'https://www.qemu.org/download/', label: 'Official Downloads', kind: 'official-download' },
	'virt-manager': { url: 'https://virt-manager.org/download.html', label: 'Official Releases', kind: 'official-download' },
	grafana: { url: 'https://grafana.com/grafana/download', label: 'Official Downloads', kind: 'official-download' },
	prometheus: { url: 'https://prometheus.io/download/', label: 'Official Binaries', kind: 'official-download' }
};

/**
 * Resolves the best direct official download or release link for any project.
 * Never proxies or mirrors binaries; always points directly to the upstream creator.
 */
export function getDirectDownload(project: {
	slug: string;
	sourceUrl: string;
	homepageUrl?: string | null;
}): DirectDownloadInfo | null {
	const override = OFFICIAL_DOWNLOAD_OVERRIDES[project.slug.toLowerCase()];
	if (override) return override;

	const raw = project.sourceUrl.trim().replace(/\/+$/, '');
	if (/^https:\/\/github\.com\/[^/]+\/[^/]+$/i.test(raw)) {
		return {
			url: `${raw}/releases/latest`,
			label: 'GitHub Releases',
			kind: 'releases'
		};
	}

	if (/^https:\/\/(codeberg\.org|gitlab\.com)\/[^/]+\/[^/]+$/i.test(raw)) {
		return {
			url: `${raw}/releases`,
			label: 'Official Releases',
			kind: 'releases'
		};
	}

	if (project.homepageUrl && /^https?:\/\//i.test(project.homepageUrl)) {
		return {
			url: project.homepageUrl,
			label: 'Official Site',
			kind: 'official-download'
		};
	}

	return null;
}

/**
 * Records a download/artifact click asynchronously without blocking navigation.
 */
export function trackDownload(targetType: 'project' | 'stack', targetId: string): void {
	if (typeof window === 'undefined') return;
	const payload = JSON.stringify({ targetType, targetId });
	try {
		if (navigator.sendBeacon) {
			const blob = new Blob([payload], { type: 'application/json' });
			navigator.sendBeacon('/api/downloads', blob);
			return;
		}
		fetch('/api/downloads', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: payload,
			keepalive: true
		}).catch(() => {});
	} catch {
		// non-fatal telemetry
	}
}

/**
 * Triggers a clean local file download for an auditable docker-compose.yaml artifact.
 */
export function downloadTextFile(filename: string, content: string): void {
	if (typeof window === 'undefined') return;
	const blob = new Blob([content.trim() + '\n'], { type: 'text/yaml;charset=utf-8' });
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}
