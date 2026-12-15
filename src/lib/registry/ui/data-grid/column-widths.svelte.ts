import { columnWidth, minWidthOf, shareFor } from './logic.js';
import type { GridColumn } from './types.js';

/** The widths of the Table's columns, in whole pixels, filling the room there is. */
export function createColumnWidths<T>(options: {
	columns: () => GridColumn<T>[];
	/** Pixels for the columns. 0 until the table is measured. */
	room: () => number;
	/** The widths the user set. */
	set: () => Record<string, number>;
	/** Every total a column shows. */
	totals: (column: GridColumn<T>) => string[];
}) {
	const columns = $derived(options.columns());
	const room = $derived(options.room());

	// A figure with its end cut off reads as a smaller one, so a column is never narrower than its
	// largest total. A width you drag wins, and then the whole figure is in its tooltip.
	const longest = $derived(
		columns.flatMap((column) =>
			column.total
				? [
						{
							id: column.id,
							text: options.totals(column).reduce((a, b) => (b.length > a.length ? b : a), '')
						}
					]
				: []
		)
	);
	// Measured in the page. Until then, from the number of characters.
	const measured: Record<string, number> = $state({});
	const needed = $derived(
		Object.fromEntries(longest.map(({ id, text }) => [id, measured[id] || text.length * 8]))
	);
	// On a phone the first column gives way, so a figure shows beside it.
	const own = (c: GridColumn<T>) => {
		const start = Math.max(columnWidth(c), minWidthOf(c));
		return (
			options.set()[c.id] ??
			(c === columns[0] && room
				? Math.min(start, Math.max(148, Math.round(room * 0.42)))
				: Math.max(start, Math.ceil((needed[c.id] ?? 0) + 20)))
		);
	};
	const base = $derived(columns.reduce((sum, c) => sum + own(c), 0));

	// Spare room is shared out in proportion. The last column takes what rounding leaves.
	const shown = $derived.by(() => {
		const stretch = Math.max(1, room / base);
		const out = columns.map((c) => Math.floor(own(c) * stretch));
		if (!out.length) return {};
		const left = room - out.reduce((sum, w) => sum + w, 0);
		if (left > 0) out[out.length - 1] += left;
		return Object.fromEntries(columns.map((c, i) => [c.id, out[i]]));
	});
	const total = $derived(columns.reduce((sum, c) => sum + shown[c.id], 0));

	return {
		/** The longest total of each column, for the page to measure into `measured`. */
		get longest() {
			return longest;
		},
		measured,
		of: (column: GridColumn<T> | undefined) => (column ? shown[column.id] : 0),
		get total() {
			return total;
		},
		/** The width to keep for a column that was dragged to `px`. */
		kept: (column: GridColumn<T>, px: number) => shareFor(px, base - own(column), room)
	};
}
