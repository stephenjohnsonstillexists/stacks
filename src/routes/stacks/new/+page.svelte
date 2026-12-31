<script lang="ts">
	import { goto } from '$app/navigation';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let name = $state('');
	let purpose = $state('');
	let description = $state('');
	let substackId = $state('');
	let installCompose = $state('');
	let installGuide = $state('');
	let items = $state<Array<{ projectId: string; role: string; notes: string }>>([]);
	let initialized = $state(false);

	let submitting = $state(false);
	let errorMessage = $state('');
	let dragIndex = $state<number | null>(null);
	let overIndex = $state<number | null>(null);

	function moveRow(from: number, to: number) {
		if (from === to || to < 0 || to >= items.length) return;
		const next = [...items];
		const [moved] = next.splice(from, 1);
		next.splice(to, 0, moved);
		items = next;
	}

	function onDragStart(idx: number, event: DragEvent) {
		dragIndex = idx;
		if (event.dataTransfer) {
			event.dataTransfer.effectAllowed = 'move';
			event.dataTransfer.setData('text/plain', String(idx));
		}
	}

	function onDragOver(idx: number, event: DragEvent) {
		event.preventDefault();
		if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
		overIndex = idx;
	}

	function onDrop(idx: number, event: DragEvent) {
		event.preventDefault();
		if (dragIndex !== null && dragIndex !== idx) {
			moveRow(dragIndex, idx);
		}
		dragIndex = null;
		overIndex = null;
	}

	function onDragEnd() {
		dragIndex = null;
		overIndex = null;
	}

	$effect(() => {
		if (initialized) return;
		initialized = true;
		if (data.forkSource) {
			name = data.forkSource.name;
			purpose = data.forkSource.purpose;
			description = data.forkSource.description;
			substackId = data.forkSource.substackId ?? data.substacks[0]?.id ?? '';
			installCompose = data.forkSource.installCompose ?? '';
			installGuide = data.forkSource.installGuide ?? '';
			items =
				data.forkSource.items.length > 0
					? data.forkSource.items.map((it) => ({ ...it }))
					: [{ projectId: data.projects[0]?.id ?? '', role: 'Core Tool', notes: '' }];
		} else {
			substackId = data.substacks[0]?.id ?? '';
			items = [{ projectId: data.projects[0]?.id ?? '', role: 'Core Tool', notes: '' }];
		}
	});

	function addRow() {
		items = [...items, { projectId: data.projects[0]?.id ?? '', role: '', notes: '' }];
	}

	function removeRow(index: number) {
		if (items.length <= 1) return;
		items = items.filter((_, i) => i !== index);
	}

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = '';
		submitting = true;

		try {
			const res = await fetch('/api/stacks', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name,
					purpose,
					description,
					substackId: substackId || null,
					forkedFromStackId: data.forkSource?.id ?? null,
					installCompose: installCompose || null,
					installGuide: installGuide || null,
					items
				})
			});

			const payload = await res.json();
			if (!res.ok) {
				errorMessage = payload.error ?? 'Could not save Stack.';
				return;
			}
			await goto(`/stacks/${payload.slug}`);
		} catch {
			errorMessage = 'Network error while creating Stack.';
		} finally {
			submitting = false;
		}
	}
</script>

<div class="mb-4 flex items-center gap-2 text-xs text-[var(--text-muted)]">
	<a href="/" class="hover:text-[var(--text-primary)]">&lt;- Back</a>
	<span>&middot;</span>
	<span>{data.forkSource ? `Forking ${data.forkSource.slug}` : 'New Community Stack'}</span>
</div>

<section class="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
	<h1 class="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
		{data.forkSource ? 'Fork & Remix Stack' : 'Create a Purpose-Built Stack'}
	</h1>
	<p class="mt-1 text-xs text-[var(--text-secondary)]">
		Combine tools that actually work together, explain each component's role, and share clean, auditable install steps.
	</p>

	{#if !data.user}
		<div class="mt-4 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4 text-xs text-[var(--text-secondary)]">
			<a href="/auth" class="font-medium text-[var(--accent)] underline">Sign in</a> to publish or fork a Community Stack.
		</div>
	{:else}
		<form onsubmit={handleSubmit} class="mt-4 space-y-4">
			<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<div>
					<label for="stack-name" class="block text-xs font-medium text-[var(--text-secondary)]">
						Stack Name *
					</label>
					<input
						id="stack-name"
						type="text"
						required
						bind:value={name}
						placeholder="e.g. Zero-Bloat Home Server"
						class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
					/>
				</div>

				<div>
					<label for="stack-category" class="block text-xs font-medium text-[var(--text-secondary)]">
						Category
					</label>
					<select
						id="stack-category"
						bind:value={substackId}
						class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
					>
						{#each data.substacks as sub}
							<option value={sub.id}>{sub.name}</option>
						{/each}
					</select>
				</div>
			</div>

			<div>
				<label for="stack-purpose" class="block text-xs font-medium text-[var(--text-secondary)]">
					Purpose (one crisp sentence) *
				</label>
				<input
					id="stack-purpose"
					type="text"
					required
					bind:value={purpose}
					placeholder="Private reverse proxy, SSO, and backups running in under 512 MB RAM."
					class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
				/>
			</div>

			<div>
				<label for="stack-desc" class="block text-xs font-medium text-[var(--text-secondary)]">
					Why these tools work together
				</label>
				<textarea
					id="stack-desc"
					rows="3"
					bind:value={description}
					placeholder="Hardware floor, caveats, and why you chose these components over alternatives..."
					class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
				></textarea>
			</div>

			<!-- Ordered Components -->
			<div class="border-t border-[var(--border-subtle)] pt-3">
				<div class="flex items-center justify-between">
					<span class="text-xs font-semibold text-[var(--text-primary)]">
						Components ({items.length})
					</span>
					<button
						type="button"
						onclick={addRow}
						class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] cursor-pointer"
					>
						+ Add Tool
					</button>
				</div>

				<div class="mt-2 space-y-2">
					{#each items as item, idx}
						<div
							role="listitem"
							draggable="true"
							ondragstart={(e) => onDragStart(idx, e)}
							ondragover={(e) => onDragOver(idx, e)}
							ondrop={(e) => onDrop(idx, e)}
							ondragend={onDragEnd}
							class="stacks-dnd-item grid grid-cols-1 gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-2.5 sm:grid-cols-[auto_1fr_1fr_auto] {dragIndex === idx
								? 'stacks-dnd-dragging'
								: ''} {overIndex === idx && dragIndex !== idx ? 'stacks-dnd-over' : ''}"
						>
							<div class="flex items-center gap-1">
								<span
									title="Drag to reorder"
									aria-hidden="true"
									class="cursor-grab select-none px-1 font-mono text-xs text-[var(--text-muted)] active:cursor-grabbing"
								>
									::
								</span>
								<button
									type="button"
									onclick={() => moveRow(idx, idx - 1)}
									disabled={idx === 0}
									aria-label="Move component {idx + 1} up"
									class="rounded px-1 text-[10px] text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-25 cursor-pointer"
								>
									&uarr;
								</button>
								<button
									type="button"
									onclick={() => moveRow(idx, idx + 1)}
									disabled={idx === items.length - 1}
									aria-label="Move component {idx + 1} down"
									class="rounded px-1 text-[10px] text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-25 cursor-pointer"
								>
									&darr;
								</button>
							</div>

							<select
								aria-label="Tool component {idx + 1}"
								bind:value={item.projectId}
								class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
							>
								{#each data.projects as proj}
									<option value={proj.id}>{proj.name} ({proj.creatorName})</option>
								{/each}
							</select>

							<input
								type="text"
								aria-label="Role for component {idx + 1}"
								bind:value={item.role}
								placeholder="Role (e.g. Reverse Proxy)"
								class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
							/>

							<button
								type="button"
								onclick={() => removeRow(idx)}
								disabled={items.length <= 1}
								aria-label="Remove component {idx + 1}"
								class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-2 py-1 text-xs text-[var(--text-muted)] hover:text-rose-400 disabled:opacity-30 cursor-pointer"
							>
								&times;
							</button>
						</div>
					{/each}
				</div>
			</div>

			<!-- Auditable Install Artifacts -->
			<div class="grid grid-cols-1 gap-3 border-t border-[var(--border-subtle)] pt-3">
				<div>
					<label for="stack-compose" class="block text-xs font-medium text-[var(--text-secondary)]">
						Auditable Docker Compose / Command Snippet (optional)
					</label>
					<textarea
						id="stack-compose"
						rows="4"
						bind:value={installCompose}
						placeholder="services:&#10;  ..."
						class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-1.5 font-mono text-[11px] text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
					></textarea>
				</div>

				<div>
					<label for="stack-guide" class="block text-xs font-medium text-[var(--text-secondary)]">
						Setup Notes / Manual Steps (optional)
					</label>
					<textarea
						id="stack-guide"
						rows="2"
						bind:value={installGuide}
						placeholder="Key steps, required env vars (placeholders only), or hardware notes."
						class="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
					></textarea>
				</div>
			</div>

			{#if errorMessage}
				<p class="text-xs text-rose-400" role="alert">{errorMessage}</p>
			{/if}

			<div class="flex justify-end gap-2 pt-1">
				<a
					href="/"
					class="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
				>
					Cancel
				</a>
				<button
					type="submit"
					disabled={submitting}
					class="rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-40 cursor-pointer"
				>
					{submitting ? 'Publishing...' : data.forkSource ? 'Publish Fork' : 'Publish Stack'}
				</button>
			</div>
		</form>
	{/if}
</section>
