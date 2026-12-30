<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import QRCode from 'qrcode';
	import { authClient } from '$lib/auth-client';
	import { toast } from '$lib/toast.svelte';

	interface Props {
		enabled: boolean;
	}

	let { enabled }: Props = $props();

	let step = $state<'idle' | 'setup' | 'disable' | 'backup'>('idle');
	let password = $state('');
	let verifyCode = $state('');
	let totpUri = $state('');
	let qrDataUrl = $state('');
	let backupCodes = $state<string[]>([]);
	let busy = $state(false);
	let errorMsg = $state('');

	let manualSecret = $derived.by(() => {
		if (!totpUri) return '';
		try {
			return new URL(totpUri).searchParams.get('secret') ?? '';
		} catch {
			return '';
		}
	});

	async function startEnable(event: SubmitEvent) {
		event.preventDefault();
		errorMsg = '';
		busy = true;
		try {
			const res = await authClient.twoFactor.enable({ password });
			if (res.error) {
				errorMsg = res.error.message ?? 'Could not start 2FA setup. Check your password.';
				return;
			}
			const dataPayload = res.data;
			const uri = dataPayload && 'totpURI' in dataPayload ? dataPayload.totpURI : '';
			totpUri = uri;
			backupCodes = dataPayload && 'backupCodes' in dataPayload ? dataPayload.backupCodes : [];
			if (uri) {
				qrDataUrl = await QRCode.toDataURL(uri, {
					width: 220,
					margin: 2,
					color: { dark: '#1d2021', light: '#ebdbb2' }
				});
			}
			password = '';
			step = 'setup';
		} catch {
			errorMsg = 'Network error while initializing 2FA.';
		} finally {
			busy = false;
		}
	}

	async function confirmTotp(event: SubmitEvent) {
		event.preventDefault();
		errorMsg = '';
		busy = true;
		try {
			const res = await authClient.twoFactor.verifyTotp({
				code: verifyCode.trim().replace(/\s+/g, '')
			});
			if (res.error) {
				errorMsg = res.error.message ?? 'Invalid 6-digit code. Try again.';
				return;
			}
			verifyCode = '';
			step = 'idle';
			toast.show('Two-Factor Authentication enabled');
			await invalidateAll();
		} catch {
			errorMsg = 'Network error while verifying code.';
		} finally {
			busy = false;
		}
	}

	async function handleDisable(event: SubmitEvent) {
		event.preventDefault();
		errorMsg = '';
		busy = true;
		try {
			const res = await authClient.twoFactor.disable({ password });
			if (res.error) {
				errorMsg = res.error.message ?? 'Could not disable 2FA. Check your password.';
				return;
			}
			password = '';
			step = 'idle';
			totpUri = '';
			qrDataUrl = '';
			backupCodes = [];
			toast.show('Two-Factor Authentication disabled');
			await invalidateAll();
		} catch {
			errorMsg = 'Network error while disabling 2FA.';
		} finally {
			busy = false;
		}
	}

	async function regenerateBackupCodes(event: SubmitEvent) {
		event.preventDefault();
		errorMsg = '';
		busy = true;
		try {
			const res = await authClient.twoFactor.generateBackupCodes({ password });
			if (res.error) {
				errorMsg = res.error.message ?? 'Could not regenerate backup codes.';
				return;
			}
			backupCodes = res.data?.backupCodes ?? [];
			password = '';
			toast.show('Generated 10 fresh backup codes');
		} catch {
			errorMsg = 'Network error while generating backup codes.';
		} finally {
			busy = false;
		}
	}

	async function copyBackupCodes() {
		if (backupCodes.length === 0) return;
		try {
			await navigator.clipboard.writeText(backupCodes.join('\n'));
			toast.show('Backup codes copied to clipboard');
		} catch {
			// ignore clipboard error on HTTP LAN
		}
	}
</script>

<div class="mt-6 border-t border-[var(--border-subtle)] pt-5">
	<div class="flex items-center justify-between gap-2">
		<div>
			<h3 class="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
				Account Security (2FA)
			</h3>
			<p class="mt-0.5 text-[11px] text-[var(--text-muted)]">
				Works with Google Authenticator, Bitwarden, Aegis, Email OTP, and Backup Codes.
			</p>
		</div>
		<span
			class="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold {enabled
				? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-400'
				: 'border border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-muted)]'}"
		>
			{enabled ? '2FA Active' : 'Off'}
		</span>
	</div>

	{#if !enabled && step === 'idle'}
		<form onsubmit={startEnable} class="mt-3 space-y-2">
			<label for="tfa-enable-pw" class="block text-[11px] text-[var(--text-secondary)]">
				Confirm your password to enable 2FA
			</label>
			<div class="flex gap-2">
				<input
					id="tfa-enable-pw"
					type="password"
					required
					bind:value={password}
					placeholder="Current password"
					class="min-w-0 flex-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
				/>
				<button
					type="submit"
					disabled={busy}
					class="shrink-0 rounded-[var(--radius-sm)] bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
				>
					{busy ? '...' : 'Enable 2FA'}
				</button>
			</div>
		</form>
	{:else if step === 'setup'}
		<div class="mt-3 space-y-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3.5">
			<p class="text-xs font-medium text-[var(--text-primary)]">
				1. Scan this QR code in Google Authenticator, Bitwarden, or Aegis:
			</p>
			{#if qrDataUrl}
				<div class="flex justify-center">
					<img
						src={qrDataUrl}
						alt="Authenticator App QR Code"
						class="h-44 w-44 rounded-[var(--radius-sm)] border border-[var(--border-subtle)]"
					/>
				</div>
			{/if}
			{#if manualSecret}
				<p class="break-all font-mono text-[10px] text-[var(--text-muted)]">
					Manual key: <span class="text-[var(--text-primary)]">{manualSecret}</span>
				</p>
			{/if}

			{#if backupCodes.length > 0}
				<div class="border-t border-[var(--border-subtle)] pt-2.5">
					<div class="flex items-center justify-between">
						<span class="text-[11px] font-medium text-[var(--text-secondary)]">
							2. Save your 10 one-time backup codes
						</span>
						<button
							type="button"
							onclick={copyBackupCodes}
							class="text-[11px] text-[var(--accent)] hover:underline cursor-pointer"
						>
							Copy all
						</button>
					</div>
					<div class="mt-1.5 grid grid-cols-2 gap-1 font-mono text-[11px] text-[var(--text-primary)]">
						{#each backupCodes as code}
							<span class="rounded bg-[var(--bg-surface)] px-2 py-0.5 text-center">{code}</span>
						{/each}
					</div>
				</div>
			{/if}

			<form onsubmit={confirmTotp} class="space-y-2 border-t border-[var(--border-subtle)] pt-2.5">
				<label for="tfa-confirm-code" class="block text-[11px] font-medium text-[var(--text-secondary)]">
					3. Enter the 6-digit code from your app to activate
				</label>
				<div class="flex gap-2">
					<input
						id="tfa-confirm-code"
						type="text"
						inputmode="numeric"
						autocomplete="one-time-code"
						required
						bind:value={verifyCode}
						placeholder="123456"
						class="min-w-0 flex-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
					/>
					<button
						type="submit"
						disabled={busy}
						class="shrink-0 rounded-[var(--radius-sm)] bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
					>
						{busy ? '...' : 'Verify & Activate'}
					</button>
				</div>
			</form>
		</div>
	{:else if enabled}
		<div class="mt-3 space-y-2.5">
			<div class="flex flex-wrap gap-2">
				<button
					type="button"
					onclick={() => {
						errorMsg = '';
						step = step === 'backup' ? 'idle' : 'backup';
					}}
					class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] cursor-pointer"
				>
					New Backup Codes
				</button>
				<button
					type="button"
					onclick={() => {
						errorMsg = '';
						step = step === 'disable' ? 'idle' : 'disable';
					}}
					class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1 text-[11px] text-rose-400 hover:border-rose-500/50 cursor-pointer"
				>
					Disable 2FA
				</button>
			</div>

			{#if step === 'backup'}
				<form onsubmit={regenerateBackupCodes} class="space-y-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3">
					<div class="flex gap-2">
						<input
							type="password"
							required
							bind:value={password}
							placeholder="Confirm password"
							class="min-w-0 flex-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
						/>
						<button
							type="submit"
							disabled={busy}
							class="shrink-0 rounded-[var(--radius-sm)] bg-[var(--accent)] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
						>
							Generate
						</button>
					</div>
					{#if backupCodes.length > 0}
						<div class="grid grid-cols-2 gap-1 pt-1 font-mono text-[11px] text-[var(--text-primary)]">
							{#each backupCodes as code}
								<span class="rounded bg-[var(--bg-surface)] px-2 py-0.5 text-center">{code}</span>
							{/each}
						</div>
						<button
							type="button"
							onclick={copyBackupCodes}
							class="text-[11px] text-[var(--accent)] hover:underline cursor-pointer"
						>
							Copy backup codes
						</button>
					{/if}
				</form>
			{:else if step === 'disable'}
				<form onsubmit={handleDisable} class="flex gap-2 rounded-[var(--radius-sm)] border border-rose-500/30 bg-rose-500/10 p-3">
					<input
						type="password"
						required
						bind:value={password}
						placeholder="Confirm password to disable"
						class="min-w-0 flex-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
					/>
					<button
						type="submit"
						disabled={busy}
						class="shrink-0 rounded-[var(--radius-sm)] bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
					>
						Disable
					</button>
				</form>
			{/if}
		</div>
	{/if}

	{#if errorMsg}
		<p class="mt-2 text-[11px] text-rose-400" role="alert">{errorMsg}</p>
	{/if}
</div>
