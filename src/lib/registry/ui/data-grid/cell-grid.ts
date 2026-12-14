// The grid's behaviour, on @ui-sdk/core: one tab stop with arrow keys, a block of cells
// (drag, Shift+arrows, copy) and column reorder from a grip, by drag or keyboard.
import {
	byCell,
	byCellRange,
	createCellRange,
	createChange,
	createController,
	createGridFocus,
	createReorder,
	definePrimitive,
	selects,
	type CellBounds,
	type CellRange,
	type ChangeDetails,
	type GridCell,
	type ReorderDraft,
	type ReorderMessage,
	type ReorderReason
} from '@ui-sdk/core';
import { createParts } from '@ui-sdk/svelte/primitive';
import { fromControl } from './logic.js';

export type CellGridController = ReturnType<typeof createCellGridController>;

export const createCellGridController = () =>
	createController<{
		focusCell: (cell: GridCell) => void;
		setActive: (cell: GridCell) => void;
	}>();

type CellGridOptions = {
	rows?: number;
	/** Some rows open and close others, which a screen reader announces. */
	tree?: boolean;
	/** Columns fixed in front of `order`. They take focus but do not move. */
	pinned?: number;
	/** Rows Page Up and Page Down move. */
	pageSize?: number;
	/** Ids of the columns that can move, in order. */
	order?: string[];
	onOrderChange?: (order: string[], details: ChangeDetails<ReorderReason>) => void;
	/** The text of a cell, for copy. */
	cellText?: (cell: GridCell) => string;
	/** Brings a row that may not be rendered into view, before focus moves to it. */
	reveal?: (cell: GridCell) => void;
	/** The cell with the tab stop changed. `null` when no row or column is left. */
	onActiveChange?: (cell: GridCell | null) => void;
	/** The block of cells changed. Null for one cell alone. */
	onBoundsChange?: (bounds: CellBounds | null) => void;
	/** A column's name, for the screen reader messages of a move. */
	label?: (key: string) => string | undefined;
	controller?: CellGridController;
};

/** `offset` is the number of pinned columns in front, so the position is the one on screen. */
function columnMessage({ type, label, count, position, total }: ReorderMessage, offset: number) {
	const at = position + offset;
	const of = `column ${at} of ${total + offset}`;
	const name = count > 1 ? `${count} columns` : `“${label}”`;
	if (type === 'grab')
		return `${name} picked up, ${of}. Use the arrow keys to move, Space to drop, Escape to cancel.`;
	if (type === 'move') return `${name}, ${of}.`;
	if (type === 'drop') return `${name} dropped in ${of}.`;
	return `Move cancelled. ${name} is back in column ${at}.`;
}

// Marked pure, so an app that only takes the kit's small parts does not ship the grid behaviour.
export const cellGrid = /* @__PURE__ */ definePrimitive({
	name: 'cell-grid',
	options: {
		rows: 'number',
		tree: 'boolean',
		pinned: 'number',
		pageSize: 'number',
		order: 'list',
		onOrderChange: 'callback',
		cellText: 'action',
		reveal: 'action',
		onActiveChange: 'action',
		onBoundsChange: 'action',
		label: 'action',
		controller: 'value'
	},
	controlled: ['order'],
	state: (options: CellGridOptions) => ({
		active: null as GridCell | null,
		range: null as CellRange | null,
		order: options.order ?? [],
		moving: null as ReorderDraft | null,
		// In the state, so the role follows when it changes.
		tree: options.tree ?? false
	}),
	sync: (options) => ({
		tree: options.tree ?? false,
		...(options.order === undefined ? {} : { order: options.order })
	}),
	api: (context) => {
		const change = createChange(context);
		const rows = () => context.options().rows ?? 0;
		const pinned = () => context.options().pinned ?? 0;
		const cols = () => context.store.get().order.length + pinned();
		// UI SDK (seen in beta 23 to 25) finds a cell by the row and column its part was first given,
		// so a row that a new one pushed down still answered to its old number, and took the focus
		// meant for another. `attrs` always gets the current ones: they are kept here, by cell id,
		// and handed over in place of the old.
		const places = new Map<string, GridCell>();
		const parts = () =>
			[...context.parts()].map((part) => {
				const id = (part.props as { id?: string }).id;
				const place = id === undefined ? undefined : places.get(id);
				return place ? { ...part, el: part.el, props: { ...part.props, ...place } } : part;
			}) as unknown as ReturnType<typeof context.parts>;
		const grid = createGridFocus(
			{ ...context, parts },
			{
				key: 'active',
				rows,
				cols,
				pageSize: () => context.options().pageSize ?? 10,
				reveal: (cell) => context.options().reveal?.(cell),
				onMove: (cell) => context.options().onActiveChange?.(cell)
			}
		);
		const range = createCellRange(context, { key: 'range', grid, rows, cols });
		let told: CellRange | null = null;
		context.store.subscribe(() => {
			const state = context.store.get();
			if (state.range === told) return;
			told = state.range;
			context.options().onBoundsChange?.(told && range.bounds(state));
		});
		const reorder = createReorder(context, {
			slot: 'column',
			key: 'order',
			draft: 'moving',
			orientation: () => 'horizontal',
			set: (value, details) => change('order', value, details),
			// A copy follows the pointer; the header itself sits at the place it would land.
			preview: true,
			createAutoScroll: { edge: 56, speed: 18 },
			label: (key) => context.options().label?.(key),
			message: (message) => columnMessage(message, pinned())
		});
		// Fewer rows or columns than before: the tab stop moves back inside the grid, without taking focus.
		context.onOptions((options) => {
			const { active, order } = context.store.get();
			const rows = options.rows ?? 0;
			const cols = (options.order ?? order).length + (options.pinned ?? 0);
			if (!active || (active.row < rows && active.col < cols)) return;
			const next =
				rows && cols
					? { row: Math.min(active.row, rows - 1), col: Math.min(active.col, cols - 1) }
					: null;
			context.store.set({ active: next, range: null });
			options.onActiveChange?.(next);
		});
		return {
			grid,
			range,
			reorder,
			places,
			focusCell: (cell: GridCell) => grid.focus(cell),
			// Moves the tab stop and brings its row into view, without taking focus.
			setActive(cell: GridCell) {
				const options = context.options();
				context.store.set({ active: cell, range: null });
				options.reveal?.(cell);
				options.onActiveChange?.(cell);
			},
			copy(event: ClipboardEvent) {
				const read = context.options().cellText;
				if (!read || !event.clipboardData) return;
				const text = range.text(context.store.get(), read);
				if (!text) return;
				event.preventDefault();
				event.clipboardData.setData('text/plain', text);
			}
		};
	},
	slots: (slot) => ({
		root: slot<object, { order: string[]; grabbed: string | null }>({
			state: (state, { api }) => ({
				order: api.reorder.order(state),
				grabbed: state.moving?.key ?? null
			}),
			attrs: (state) => ({
				role: state.tree ? 'treegrid' : 'grid',
				'aria-multiselectable': 'true'
			}),
			on: { copy: (event, { api }) => api.copy(event) }
		}),
		column: slot<{ value: string }>({
			props: { value: 'string' },
			attrs: (state, { key, api }) => ({
				role: 'columnheader',
				'data-grabbed': api.reorder.moving(state, key) ? '' : undefined,
				'data-dragging': api.reorder.dragging(state, key) ? '' : undefined
			}),
			on: {
				// Only the grip moves the column; the header button opens its menu.
				keydown: (event, { api, key, el }) => {
					const grip = (event.target as Element).closest<HTMLElement>('[data-grip]');
					if (!grip || !api.reorder.keydown(event, key)) return;
					event.preventDefault();
					// The header may be moved in the DOM, which drops focus.
					requestAnimationFrame(() => el?.querySelector<HTMLElement>('[data-grip]')?.focus());
				},
				pointerdown: (event, { api, key }) => {
					if ((event.target as Element).closest('[data-grip]')) api.reorder.pointerdown(event, key);
				}
			},
			bind: (el, part) => part.api.reorder.bind(el, part)
		}),
		cell: slot<{ id: string; row: number; col: number }>({
			props: { id: 'string', row: 'number', col: 'number' },
			selects: selects({ active: byCell, range: byCellRange }),
			attrs: (state, { props, api }) => {
				api.places.set(props.id, { row: props.row, col: props.col });
				return {
					role: 'gridcell',
					tabindex: api.grid.tabIndex(state, props),
					'data-active': api.grid.isActive(state, props) ? '' : undefined,
					...api.range.cellAttrs(state, props)
				};
			},
			on: {
				// A cell's editor keeps its keys and presses.
				keydown: (event, { api, el }) => {
					if (event.target === el) api.range.keydown(event);
				},
				pointerdown: (event, { api, props, el }) => {
					if (!fromControl(event, el)) api.range.pointerdown(event, props);
				}
			},
			bind: (el, { api, props }) => {
				const leave = api.range.bind(el, props);
				return () => {
					leave();
					api.places.delete(props.id);
				};
			}
		})
	})
});

const parts = /* @__PURE__ */ createParts(cellGrid, { root: 'div', column: 'div', cell: 'div' });

export const CellGrid = /* @__PURE__ */ (() => parts.Root)();
export const CellGridColumn = /* @__PURE__ */ (() => parts.Column)();
export const CellGridCell = /* @__PURE__ */ (() => parts.Cell)();
