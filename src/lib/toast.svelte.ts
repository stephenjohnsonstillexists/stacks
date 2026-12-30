export interface ToastItem {
	id: number;
	message: string;
	actionLabel?: string;
	actionHref?: string;
}

class ToastStore {
	items = $state<ToastItem[]>([]);
	private nextId = 1;

	show(message: string, options?: { actionLabel?: string; actionHref?: string; durationMs?: number }) {
		const id = this.nextId++;
		const item: ToastItem = {
			id,
			message,
			actionLabel: options?.actionLabel,
			actionHref: options?.actionHref
		};
		this.items = [...this.items.slice(-2), item];
		const ms = options?.durationMs ?? 2600;
		setTimeout(() => {
			this.dismiss(id);
		}, ms);
	}

	dismiss(id: number) {
		this.items = this.items.filter((t) => t.id !== id);
	}
}

export const toast = new ToastStore();
