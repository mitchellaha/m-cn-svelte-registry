// Spike: a spreadsheet-style grid primitive on @ui-sdk/core behaviours.
// Grid focus (one tab stop, arrows), a cell range (drag, Shift+arrows) and column reorder.
import {
	byCell,
	byCellRange,
	createCellRange,
	createGridFocus,
	createReorder,
	definePrimitive,
	selects,
	type CellRange,
	type GridCell,
	type ReorderDraft
} from '@ui-sdk/core';
import { createParts } from '@ui-sdk/svelte/primitive';

export type CellGridOptions = {
	rows?: number;
	columns?: string[];
};

export const cellGrid = definePrimitive({
	name: 'cell-grid',
	options: { rows: 'number', columns: 'list' },
	state: (options: CellGridOptions) => ({
		active: null as GridCell | null,
		range: null as CellRange | null,
		order: options.columns ?? [],
		moving: null as ReorderDraft | null
	}),
	api: (context) => {
		const rows = () => context.options().rows ?? 0;
		const cols = () => context.store.get().order.length;
		const grid = createGridFocus(context, { key: 'active', rows, cols });
		const range = createCellRange(context, { key: 'range', grid, rows, cols });
		const reorder = createReorder(context, {
			slot: 'column',
			key: 'order',
			draft: 'moving',
			orientation: () => 'horizontal',
			set: (value) => {
				context.store.set({ order: value });
				return true;
			}
		});
		return { grid, range, reorder };
	},
	slots: (slot) => ({
		root: slot<
			object,
			{ order: string[]; bounds: ReturnType<ReturnType<typeof createCellRange>['bounds']> }
		>({
			state: (state, { api }) => ({
				order: api.reorder.order(state),
				bounds: api.range.bounds(state)
			}),
			attrs: () => ({ role: 'grid' })
		}),
		column: slot<{ value: string }>({
			props: { value: 'string' },
			attrs: (state, { key, api }) => ({
				role: 'columnheader',
				tabindex: '0',
				'aria-roledescription': 'sortable column',
				'data-grabbed': api.reorder.moving(state, key) ? '' : undefined
			}),
			on: {
				keydown: (event, { api, key }) => {
					api.reorder.keydown(event, key);
				},
				pointerdown: (event, { api, key }) => api.reorder.pointerdown(event, key)
			},
			bind: (el, part) => part.api.reorder.bind(el, part)
		}),
		cell: slot<{ id: string; row: number; col: number }>({
			props: { id: 'string', row: 'number', col: 'number' },
			selects: selects({ active: byCell, range: byCellRange }),
			attrs: (state, { props, api }) => ({
				role: 'gridcell',
				tabindex: api.grid.tabIndex(state, props),
				'data-active': api.grid.isActive(state, props) ? '' : undefined,
				...api.range.cellAttrs(state, props)
			}),
			on: {
				keydown: (event, { api }) => api.range.keydown(event),
				pointerdown: (event, { api, props }) => api.range.pointerdown(event, props)
			},
			bind: (el, { api, props }) => api.range.bind(el, props)
		})
	})
});

export const {
	Root: CellGrid,
	Column: CellGridColumn,
	Cell: CellGridCell
} = createParts(cellGrid, { root: 'div', column: 'div', cell: 'div' });
