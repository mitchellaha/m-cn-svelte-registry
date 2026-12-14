// Row virtualization on @ui-sdk/core's createVirtualizer, read through runes.
// Rows stay in normal flow with spacers for the ones left out, so the sticky header, the pinned
// column and the footer keep working.
import { createVirtualizer, type VirtualItem } from '@ui-sdk/core';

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

	let measured = $state.raw<VirtualItem[] | null>(null);
	let size = $state(0);

	const first = $derived.by(() => {
		const height = options.rowHeight();
		return Array.from({ length: Math.min(options.count(), FIRST_ROWS) }, (_, index) => ({
			index,
			key: String(index),
			start: index * height,
			size: height
		}));
	});
	// No measured rows while there are rows means "not measured yet".
	const pending = $derived(!measured || (measured.length === 0 && options.count() > 0));
	const items = $derived(pending ? first : (measured ?? []));

	// The row count or the row height changed: positions are worked out again.
	$effect(() => {
		options.count();
		options.rowHeight();
		virtual.reset();
		virtual.refresh();
	});

	return {
		get items() {
			return items;
		},
		get bottom() {
			const last = items.at(-1);
			return pending || !last ? 0 : Math.max(0, size - (last.start + last.size));
		},
		scrollToIndex: (index: number) => virtual.scrollToIndex(index),
		/** An attachment for the scrolling element. */
		connect(el: HTMLElement) {
			const read = () => {
				measured = virtual.items();
				size = virtual.size();
			};
			const unsubscribe = virtual.subscribe(read);
			const disconnect = virtual.connect(el);
			read();
			return () => {
				disconnect();
				unsubscribe();
			};
		}
	};
}
