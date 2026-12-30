<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { authClient } from '$lib/auth-client';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let mode = $state<'signin' | 'signup'>('signin');
	let email = $state('');
	let password = $state('');
	let name = $state('');
	let username = $state('');
	let submitting = $state(false);
	let errorMessage = $state('');
	let handleStatus = $state<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle');
	let handleTimer: ReturnType<typeof setTimeout> | null = null;

	// Two-Factor Challenge state (Authenticator App TOTP, Email OTP, or Backup Code)
	let twoFactorPending = $state(false);
	let twoFactorMethod = $state<'totp' | 'email' | 'backup'>('totp');
	let twoFactorCode = $state('');
	let trustDevice = $state(true);
	let emailOtpSent = $state(false);
	let sendingEmailOtp = $state(false);

	let cleanPreviewHandle = $derived(
		username
			.trim()
			.toLowerCase()
			.replace(/[^a-z0-9_-]/g, '')
	);

	function onHandleInput() {
		if (handleTimer) clearTimeout(handleTimer);
		const clean = cleanPreviewHandle;
		if (!clean) {
			handleStatus = 'idle';
			return;
		}
		if (clean.length < 2) {
			handleStatus = 'invalid';
			return;
		}
		handleStatus = 'checking';
		handleTimer = setTimeout(async () => {
			try {
				const res = await fetch(`/api/auth/check-handle?handle=${encodeURIComponent(clean)}`);
				if (!res.ok) return;
				const payload = await res.json();
				if (!payload.valid) handleStatus = 'invalid';
				else handleStatus = payload.available ? 'available' : 'taken';
			} catch {
				handleStatus = 'idle';
			}
		}, 250);
	}

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = '';
		submitting = true;

		try {
			if (mode === 'signin') {
				const res = await authClient.signIn.email({
					email: email.trim(),
					password
				});
				if (res.error) {
					errorMessage = res.error.message ?? 'Invalid email or password.';
					return;
				}
				if ((res.data as { twoFactorRedirect?: boolean } | null)?.twoFactorRedirect) {
					twoFactorPending = true;
					twoFactorMethod = 'totp';
					twoFactorCode = '';
					emailOtpSent = false;
					return;
				}
			} else {
				const cleanUsername = username
					.trim()
					.toLowerCase()
					.replace(/[^a-z0-9_-]/g, '');

				const res = await authClient.signUp.email({
					email: email.trim(),
					password,
					name: name.trim() || cleanUsername || 'Builder',
					...(cleanUsername ? { username: cleanUsername } : {})
				} as Parameters<typeof authClient.signUp.email>[0]);

				if (res.error) {
					errorMessage = res.error.message ?? 'Could not create account.';
					return;
				}
			}

			await invalidateAll();
			await goto(mode === 'signup' ? '/onboarding' : data.next);
		} catch {
			errorMessage = 'Something went wrong. Please try again.';
		} finally {
			submitting = false;
		}
	}

	async function sendEmailOtp() {
		errorMessage = '';
		sendingEmailOtp = true;
		try {
			const res = await authClient.twoFactor.sendOtp();
			if (res.error) {
				errorMessage = res.error.message ?? 'Could not send email verification code.';
				return;
			}
			emailOtpSent = true;
		} catch {
			errorMessage = 'Network error while sending email code.';
		} finally {
			sendingEmailOtp = false;
		}
	}

	async function handleVerifyTwoFactor(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = '';
		const cleanCode = twoFactorCode.trim().replace(/\s+/g, '');
		if (!cleanCode) return;

		submitting = true;
		try {
			const res =
				twoFactorMethod === 'totp'
					? await authClient.twoFactor.verifyTotp({ code: cleanCode, trustDevice })
					: twoFactorMethod === 'email'
						? await authClient.twoFactor.verifyOtp({ code: cleanCode, trustDevice })
						: await authClient.twoFactor.verifyBackupCode({ code: cleanCode, trustDevice });

			if (res.error) {
				errorMessage = res.error.message ?? 'Invalid verification code.';
				return;
			}

			await invalidateAll();
			await goto(data.next);
		} catch {
			errorMessage = 'Network error while verifying 2FA code.';
		} finally {
			submitting = false;
		}
	}
</script>

<div class="mx-auto max-w-md py-10">
	<div class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
		{#if twoFactorPending}
			<div class="mb-5">
				<h1 class="text-xl font-semibold tracking-tight">Two-Factor Verification</h1>
				<p class="mt-1 text-xs text-[var(--text-secondary)]">
					Choose your verification method to finish signing in.
				</p>
			</div>

			<div class="mb-5 grid grid-cols-3 gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-1 text-[11px]">
				<button
					type="button"
					onclick={() => {
						twoFactorMethod = 'totp';
						twoFactorCode = '';
						errorMessage = '';
					}}
					class="rounded-[var(--radius-sm)] py-1.5 font-medium transition-colors cursor-pointer {twoFactorMethod === 'totp'
						? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
						: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
				>
					Auth App
				</button>
				<button
					type="button"
					onclick={() => {
						twoFactorMethod = 'email';
						twoFactorCode = '';
						errorMessage = '';
					}}
					class="rounded-[var(--radius-sm)] py-1.5 font-medium transition-colors cursor-pointer {twoFactorMethod === 'email'
						? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
						: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
				>
					Email Code
				</button>
				<button
					type="button"
					onclick={() => {
						twoFactorMethod = 'backup';
						twoFactorCode = '';
						errorMessage = '';
					}}
					class="rounded-[var(--radius-sm)] py-1.5 font-medium transition-colors cursor-pointer {twoFactorMethod === 'backup'
						? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
						: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
				>
					Backup
				</button>
			</div>

			{#if twoFactorMethod === 'email'}
				<div class="mb-4 flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-xs">
					<span class="text-[var(--text-secondary)]">
						{emailOtpSent ? '6-digit code sent to your email.' : 'Send a one-time code to your email:'}
					</span>
					<button
						type="button"
						disabled={sendingEmailOtp}
						onclick={sendEmailOtp}
						class="shrink-0 font-semibold text-[var(--accent)] hover:underline disabled:opacity-50 cursor-pointer"
					>
						{sendingEmailOtp ? 'Sending...' : emailOtpSent ? 'Resend' : 'Send Code'}
					</button>
				</div>
			{/if}

			<form onsubmit={handleVerifyTwoFactor} class="space-y-4">
				<div>
					<label for="tfa-code-input" class="block text-xs font-medium text-[var(--text-secondary)]">
						{twoFactorMethod === 'totp'
							? '6-digit code from Google Authenticator / Bitwarden / Aegis'
							: twoFactorMethod === 'email'
								? '6-digit code from your email'
								: 'One-time backup recovery code'}
					</label>
					<input
						id="tfa-code-input"
						type="text"
						required
						autocomplete="one-time-code"
						inputmode={twoFactorMethod === 'backup' ? 'text' : 'numeric'}
						bind:value={twoFactorCode}
						placeholder={twoFactorMethod === 'backup' ? 'xxxxx-xxxxx' : '123456'}
						class="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 font-mono text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
					/>
				</div>

				<label class="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
					<input type="checkbox" bind:checked={trustDevice} class="accent-[var(--accent)]" />
					<span>Trust this device for 30 days</span>
				</label>

				{#if errorMessage}
					<p
						role="alert"
						aria-live="polite"
						class="rounded-[var(--radius-sm)] border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
					>
						{errorMessage}
					</p>
				{/if}

				<div class="flex items-center gap-2">
					<button
						type="button"
						onclick={() => {
							twoFactorPending = false;
							errorMessage = '';
						}}
						class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
					>
						Back
					</button>
					<button
						type="submit"
						disabled={submitting}
						class="flex-1 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
					>
						{submitting ? 'Verifying...' : 'Verify & Sign In'}
					</button>
				</div>
			</form>
		{:else}
		<div class="mb-6">
			<h1 class="text-xl font-semibold tracking-tight">
				{mode === 'signin' ? 'Sign in to Stacks' : 'Create your Stacks account'}
			</h1>
			<p class="mt-1 text-xs text-[var(--text-secondary)]">
				Browsing is always free without an account. Sign in to cast signals, comment, submit tools, and build My Stack.
			</p>
		</div>

		<div class="mb-6 grid grid-cols-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-1 text-xs">
			<button
				type="button"
				onclick={() => {
					mode = 'signin';
					errorMessage = '';
				}}
				class="rounded-[var(--radius-sm)] py-1.5 font-medium transition-colors cursor-pointer {mode === 'signin'
					? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
					: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
			>
				Sign In
			</button>
			<button
				type="button"
				onclick={() => {
					mode = 'signup';
					errorMessage = '';
				}}
				class="rounded-[var(--radius-sm)] py-1.5 font-medium transition-colors cursor-pointer {mode === 'signup'
					? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
					: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
			>
				Create Account
			</button>
		</div>

		<form onsubmit={handleSubmit} class="space-y-4">
			{#if mode === 'signup'}
				<div>
					<label for="auth-name" class="block text-xs font-medium text-[var(--text-secondary)]">
						Display Name
					</label>
					<input
						id="auth-name"
						type="text"
						required
						autocomplete="name"
						bind:value={name}
						placeholder="Stephen"
						class="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
					/>
				</div>

				<div>
					<div class="flex items-center justify-between gap-2">
						<label for="auth-username" class="block text-xs font-medium text-[var(--text-secondary)]">
							Handle (your Stack URL)
						</label>
						{#if handleStatus === 'available'}
							<span class="text-[11px] font-medium text-emerald-400">Available</span>
						{:else if handleStatus === 'taken'}
							<span class="text-[11px] font-medium text-rose-400">Already taken</span>
						{:else if handleStatus === 'invalid'}
							<span class="text-[11px] text-amber-400">Min 2 chars (a-z, 0-9, -, _)</span>
						{/if}
					</div>
					<input
						id="auth-username"
						type="text"
						autocomplete="username"
						bind:value={username}
						oninput={onHandleInput}
						placeholder="oslo"
						class="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
					/>
					{#if cleanPreviewHandle}
						<p class="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
							stacksapp.dev/u/{cleanPreviewHandle}
						</p>
					{/if}
				</div>
			{/if}

			<div>
				<label for="auth-email" class="block text-xs font-medium text-[var(--text-secondary)]">
					Email
				</label>
				<input
					id="auth-email"
					type="email"
					required
					autocomplete="email"
					bind:value={email}
					placeholder="you@domain.com"
					class="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
				/>
			</div>

			<div>
				<label for="auth-password" class="block text-xs font-medium text-[var(--text-secondary)]">
					Password
				</label>
				<input
					id="auth-password"
					type="password"
					required
					minlength={8}
					autocomplete={mode === 'signin' ? 'current-password' : 'new-password'}
					bind:value={password}
					placeholder="Minimum 8 characters"
					class="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
				/>
			</div>

			{#if errorMessage}
				<p
					role="alert"
					aria-live="polite"
					class="rounded-[var(--radius-sm)] border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
				>
					{errorMessage}
				</p>
			{/if}

			<button
				type="submit"
				disabled={submitting || (mode === 'signup' && handleStatus === 'taken')}
				class="w-full rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
			>
				{#if submitting}
					{mode === 'signin' ? 'Signing in...' : 'Creating account...'}
				{:else}
					{mode === 'signin' ? 'Sign In' : 'Create Account'}
				{/if}
			</button>
		</form>
		{/if}
	</div>
</div>
