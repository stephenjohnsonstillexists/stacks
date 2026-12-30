<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const PUBLIC_RULES = [
		{ title: 'No Spam', desc: 'No automated flooding, link-farm dumps, or repetitive self-promotion.' },
		{ title: 'No Scams', desc: 'No phishing, fake downloads, or deceptive impersonation.' },
		{ title: 'No Malware', desc: 'No malicious binaries, obfuscated payloads, or backdoored install snippets.' },
		{ title: 'No Doxxing', desc: 'No publishing private personal information, credentials, or home addresses.' },
		{ title: 'No Coordinated Harassment or Platform Abuse', desc: 'No brigading, vote manipulation, or targeted dox/harassment campaigns.' }
	];
</script>

<div class="mb-4 flex items-center gap-2 text-xs text-[var(--text-muted)]">
	<a href="/" class="hover:text-[var(--text-primary)]">&lt;- Back</a>
	<span>&middot;</span>
	<span>Public Moderation Log</span>
</div>

<section class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
	<h1 class="text-lg font-bold tracking-tight text-[var(--text-primary)]">
		Free Speech &amp; Transparent Moderation
	</h1>
	<p class="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
		Stacks does not police opinions, language, or spicy technical takes. Moderation is strictly limited to five narrow public rules, and every removal or enforcement action is logged publicly here.
	</p>

	<div class="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
		{#each PUBLIC_RULES as rule}
			<div class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3">
				<h2 class="text-xs font-semibold text-[var(--text-primary)]">{rule.title}</h2>
				<p class="mt-0.5 text-[11px] leading-snug text-[var(--text-muted)]">{rule.desc}</p>
			</div>
		{/each}
	</div>

	<div class="mt-5 border-t border-[var(--border-subtle)] pt-4">
		<h2 class="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
			Recent Moderation Actions ({data.entries.length})
		</h2>

		{#if data.entries.length === 0}
			<p class="mt-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4 text-center text-xs text-[var(--text-muted)]">
				Zero moderation actions logged. Everything on the platform is intact.
			</p>
		{:else}
			<div class="mt-2 divide-y divide-[var(--border-subtle)] rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)]">
				{#each data.entries as entry}
					<div class="px-3 py-2.5 text-xs">
						<div class="flex flex-wrap items-center justify-between gap-2">
							<span class="font-mono font-semibold text-[var(--text-primary)]">
								{entry.action} ({entry.targetType}:{entry.targetId})
							</span>
							<span class="text-[10px] text-[var(--text-muted)]">
								{new Date(entry.createdAt).toLocaleString()}
							</span>
						</div>
						<p class="mt-1 text-[11px] text-[var(--text-secondary)]">
							Reason: {entry.reason}
						</p>
						{#if entry.moderatorUsername || entry.moderatorName}
							<p class="mt-0.5 text-[10px] text-[var(--text-muted)]">
								By {entry.moderatorUsername ? `@${entry.moderatorUsername}` : entry.moderatorName}
							</p>
						{/if}
					</div>
				{/each}
			</div>
		{/if}
	</div>
</section>
