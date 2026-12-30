<script lang="ts">
	interface Props {
		targetType: 'project' | 'stack' | 'comment';
		targetId: string;
		targetLabel: string;
		isSignedIn: boolean;
	}

	let { targetType, targetId, targetLabel, isSignedIn }: Props = $props();

	let open = $state(false);
	let category = $state<'spam' | 'scam' | 'malware' | 'doxxing' | 'harassment' | 'platform_abuse'>('spam');
	let details = $state('');
	let submitting = $state(false);
	let submitted = $state(false);
	let errorMessage = $state('');

	const NARROW_RULES = [
		{ id: 'spam', label: 'Spam / automated flooding' },
		{ id: 'scam', label: 'Scam / phishing / fake download' },
		{ id: 'malware', label: 'Malware / malicious install snippet' },
		{ id: 'doxxing', label: 'Doxxing / private personal info' },
		{ id: 'harassment', label: 'Coordinated harassment' },
		{ id: 'platform_abuse', label: 'Vote manipulation / platform abuse' }
	] as const;

	async function submitReport(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = '';
		submitting = true;
		try {
			const res = await fetch('/api/reports', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ targetType, targetId, category, details })
			});
			const payload = await res.json();
			if (!res.ok) {
				errorMessage = payload.error ?? 'Could not submit report.';
				return;
			}
			submitted = true;
			details = '';
		} catch {
			errorMessage = 'Network error while sending report.';
		} finally {
			submitting = false;
		}
	}
</script>

<button
	type="button"
	onclick={() => {
		submitted = false;
		errorMessage = '';
		open = true;
	}}
	class="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
>
	Report
</button>

{#if open}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
		<button
			type="button"
			aria-label="Close report dialog"
			onclick={() => (open = false)}
			class="fixed inset-0 cursor-default"
		></button>
		<div
			role="dialog"
			aria-modal="true"
			aria-label="Report {targetLabel}"
			class="relative z-10 w-full max-w-md rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-2xl"
		>
			<div class="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
				<h2 class="text-sm font-semibold text-[var(--text-primary)]">
					Report {targetLabel}
				</h2>
				<button
					type="button"
					onclick={() => (open = false)}
					class="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
				>
					Close
				</button>
			</div>

			<p class="mt-2.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
				Stacks is free-speech first. We only act on narrow rules: spam, scams, malware, doxxing, coordinated harassment, and platform abuse. No opinion policing.
			</p>

			{#if !isSignedIn}
				<p class="mt-3 text-xs text-[var(--text-secondary)]">
					<a href="/auth" class="text-[var(--accent)] underline">Sign in</a> to submit a report.
				</p>
			{:else if submitted}
				<div class="mt-3 rounded-[var(--radius-sm)] border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
					Report logged. Any action taken will be published in the public
					<a href="/mod-log" class="underline">Moderation Log</a>.
				</div>
			{:else}
				<form onsubmit={submitReport} class="mt-3 space-y-3">
					<div>
						<label for="report-cat-{targetId}" class="block text-xs font-medium text-[var(--text-secondary)]">
							Rule Violation
						</label>
						<select
							id="report-cat-{targetId}"
							bind:value={category}
							class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
						>
							{#each NARROW_RULES as rule}
								<option value={rule.id}>{rule.label}</option>
							{/each}
						</select>
					</div>

					<div>
						<label for="report-details-{targetId}" class="block text-xs font-medium text-[var(--text-secondary)]">
							Evidence or context (optional)
						</label>
						<textarea
							id="report-details-{targetId}"
							rows="3"
							bind:value={details}
							placeholder="Link to malicious payload, spam pattern, or details..."
							class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
						></textarea>
					</div>

					{#if errorMessage}
						<p class="text-xs text-rose-400" role="alert">{errorMessage}</p>
					{/if}

					<div class="flex justify-end gap-2">
						<button
							type="button"
							onclick={() => (open = false)}
							class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3 py-1 text-xs text-[var(--text-secondary)] cursor-pointer"
						>
							Cancel
						</button>
						<button
							type="submit"
							disabled={submitting}
							class="rounded-[var(--radius-sm)] bg-[var(--accent)] px-3 py-1 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-40 cursor-pointer"
						>
							{submitting ? 'Sending...' : 'Submit Report'}
						</button>
					</div>
				</form>
			{/if}
		</div>
	</div>
{/if}
