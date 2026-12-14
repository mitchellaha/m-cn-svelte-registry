import { untrack } from 'svelte';
import type { CellRef } from './types.js';

/**
 * Keeps the keyboard on a cell whose row moves. An edit can sort a row somewhere else, at once or
 * when a save comes back; the browser drops the focus of an element that moves in the page, and the
 * arrow keys stop working. Call it once while the grid is set up.
 */
export function keepCellFocus(options: {
	/** Read for its changes: the ids of the rows, in order. */
	rows: () => unknown;
	viewport: () => HTMLElement | null;
	/** The cell an element is in. */
	cellOf: (el: Element) => CellRef | null;
	focus: (cell: CellRef) => void;
}) {
	let held: CellRef | null = null;
	// Before the page changes: where the focus is.
	$effect.pre(() => {
		options.rows();
		held = untrack(() => {
			const at = document.activeElement;
			return at && options.viewport()?.contains(at) ? options.cellOf(at) : null;
		});
	});
	// After: back to that record, if the move dropped it.
	$effect(() => {
		options.rows();
		untrack(() => {
			if (held && document.activeElement === document.body) options.focus(held);
			held = null;
		});
	});
}
