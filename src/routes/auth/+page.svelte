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
			await goto(data.next);
		} catch {
			errorMessage = 'Something went wrong. Please try again.';
		} finally {
			submitting = false;
		}
	}
</script>

<div class="mx-auto max-w-md py-10">
	<div class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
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
					<label for="auth-username" class="block text-xs font-medium text-[var(--text-secondary)]">
						Handle (for your public Stack URL)
					</label>
					<input
						id="auth-username"
						type="text"
						autocomplete="username"
						bind:value={username}
						placeholder="oslo"
						class="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
					/>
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
				disabled={submitting}
				class="w-full rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-60 cursor-pointer"
			>
				{#if submitting}
					{mode === 'signin' ? 'Signing in...' : 'Creating account...'}
				{:else}
					{mode === 'signin' ? 'Sign In' : 'Create Account'}
				{/if}
			</button>
		</form>
	</div>
</div>
