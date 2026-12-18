// Row virtualization on @ui-sdk/core's createVirtualizer, read through runes.
// Rows stay in normal flow with spacers for the ones left out, so the sticky header, the pinned
// column and the footer keep working.
import { createVirtualizer, type VirtualItem } from '@ui-sdk/core';
import { untrack } from 'svelte';

// Before the viewport is measured (on the server and during hydration) the virtualizer
// has no rows. These first rows are drawn then, so the prerendered page is not empty.
const FIRST_ROWS = 40;

export function createVirtualRows(options: {
	count: () => number;
	rowHeight: () => number;
	/** The row that holds focus, so it stays rendered when scrolled out of view. */
	keep: () => number | null;
}) {
	const virtual = createVirtualizer({
		count: options.count,
		estimate: options.rowHeight,
		overscan: 6,
		keep: () => {
			const index = options.keep();
			return index === null ? [] : [index];
		}
	});

	// Their own deriveds, so an edit that leaves the count alone does not work every position out again.
	const count = $derived(options.count());
	const height = $derived(options.rowHeight());

	let measured = $state.raw<VirtualItem[] | null>(null);
	let size = $state(0);

	const first = $derived.by(() => {
		return Array.from({ length: Math.min(count, FIRST_ROWS) }, (_, index) => ({
			index,
			key: String(index),
			start: index * height,
			size: height
		}));
	});
	// No measured rows while there are rows means "not measured yet".
	const pending = $derived(!measured || (measured.length === 0 && count > 0));
	const items = $derived(
		(pending ? first : (measured ?? [])).map((item, i, all) => {
			const before = all[i - 1];
			// The space of the rows left out above this one. The row kept for focus can sit far from the rest.
			return { ...item, gap: item.start - (before ? before.start + before.size : 0) };
		})
	);

	// The row count or the row height changed: positions are worked out again.
	$effect(() => {
		void count;
		void height;
		untrack(() => virtual.reset());
	});
	// The row to keep changed: the rows drawn change with it.
	$effect(() => {
		void options.keep();
		untrack(() => {
			if (measured) measured = virtual.items();
		});
	});

	return {
		get items() {
			return items;
		},
		get bottom() {
			const last = items.at(-1);
			return pending || !last ? 0 : Math.max(0, size - (last.start + last.size));
		},
		/**
		 * The last row index of the measured window, leaving out the row kept for focus. Null
		 * before the viewport is measured, when the first rows drawn say nothing of the scroll.
		 */
		get last() {
			if (pending || !measured) return null;
			const kept = options.keep();
			for (let i = measured.length - 1; i >= 0; i--)
				if (measured[i].index !== kept) return measured[i].index;
			return null;
		},
		scrollToIndex: (index: number) => virtual.scrollToIndex(index),
		/** An attachment for the scrolling element. */
		connect(el: HTMLElement) {
			const read = () => {
				measured = virtual.items();
				size = virtual.size();
			};
			const unsubscribe = virtual.subscribe(read);
			// Untracked: connecting again for each change would listen and measure anew.
			const disconnect = untrack(() => virtual.connect(el));
			untrack(read);
			return () => {
				disconnect();
				unsubscribe();
			};
		}
	};
}
