<!-- The grid's frame, and the rows, columns and setup that the parts inside share. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import type { WithElementRef } from '#lib/utils.js';
	import type { Density } from './data-grid.js';
	import type { DataGridApi, GridChange } from './state.svelte.js';
	import type { ColumnFilter, FacetOption, GridColumn, GridColumnDef, SortState } from './types.js';

	export type DataGridProps<T> = WithElementRef<
		Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'hidden'>
	> & {
		/** Bindable: an edit replaces the row it changes. */
		rows: T[];
		/**
		 * The first one is the row's title. It stays pinned, and cannot move or hide. Written as the
		 * grid's own, or with TanStack Table's names (`accessorKey`, `header`, `meta`).
		 */
		columns: GridColumn<T>[] | GridColumnDef<T>[];
		/** Defaults to the row's `id`. */
		getRowId?: (row: T) => string;
		/** Ids of the columns the rows are sectioned by, outermost first. Bindable. */
		grouping?: string[];
		/** How deep the sections open at first. 1 shows the outermost only. Unset, all are open. */
		defaultLevel?: number;
		/** A section for every option of the column, also the empty ones. */
		keepEmpty?: boolean;
		/** Bindable. */
		sort?: SortState;
		/** Order the sections by the sorted figure too, not only the rows inside them. Bindable. */
		sortGroups?: boolean;
		/** Bindable. */
		filters?: ColumnFilter[];
		/** The search text. Bindable. */
		query?: string;
		/** Ids of the columns that do not show. Bindable. */
		hidden?: string[];
		/** Ids of the columns after the first, in display order. Bindable. */
		order?: string[];
		/** Widths the user set by dragging a header edge, in pixels by column id. Bindable. */
		widths?: Record<string, number>;
		/** Bindable. */
		density?: Density;
		/** A line of totals after the rows of each section. Bindable. */
		subtotals?: boolean;
		/** Ids of the ticked rows. Bindable. */
		selection?: string[];
		/** What a row is called, for buttons and counts. */
		noun?: { one: string; many: string };
		/** The menus offer to remove rows. */
		removable?: boolean;
		/** Makes an empty row, given the values of the section it goes in. Without it rows cannot be added. */
		createRow?: (within: Record<string, string>) => T;
		/**
		 * Called before each change, undo and redo included, with what it sets, adds and removes. Save
		 * it from here. Return false to refuse it.
		 */
		onChange?: (change: GridChange<T>) => boolean | void;
		/**
		 * The rows come from a server, searched, filtered and sorted already: the grid shows them as
		 * they are. Fetch again when `query`, `filters` or `sort` change.
		 */
		manual?: boolean;
		/** With `manual`: how many rows match on the server. The last line counts these. */
		rowCount?: number;
		/** With `manual`: a fetch is running. The rows stay, dimmed. */
		loading?: boolean;
		/**
		 * With `manual`: the figures of the last line by column id, over every matching row. While
		 * more rows match than are loaded, a figure you leave out stays blank.
		 */
		totals?: Record<string, number | null>;
		/** With `manual`: the values a column's filter lists, by column id, with a count if you have one. */
		facets?: Record<string, FacetOption[]>;
		children?: Snippet<[DataGridApi<T>]>;
	};
</script>

<script lang="ts" generics="T">
	import { cn } from '#lib/utils.js';
	import { fromColumnDefs } from './logic.js';
	import FilterPopup from './filter-popup.svelte';
	import { DataGridState as State, setDataGrid } from './state.svelte.js';

	let {
		ref = $bindable(null),
		class: className,
		rows = $bindable(),
		columns: given,
		getRowId = (row) => (row as { id: string }).id,
		grouping = $bindable([]),
		defaultLevel,
		keepEmpty = false,
		sort = $bindable(null),
		sortGroups = $bindable(false),
		filters = $bindable([]),
		query = $bindable(''),
		hidden = $bindable([]),
		order = $bindable(),
		widths = $bindable({}),
		density = $bindable('comfortable'),
		subtotals = $bindable(false),
		selection = $bindable([]),
		noun = { one: 'row', many: 'rows' },
		removable = false,
		createRow,
		onChange,
		manual = false,
		rowCount,
		loading = false,
		totals,
		facets,
		onkeydown,
		children,
		...restProps
	}: DataGridProps<T> = $props();

	const columns = $derived(fromColumnDefs<T>(given));

	const grid = setDataGrid(
		new State<T>({
			get rows() {
				return rows;
			},
			set rows(next) {
				rows = next;
			},
			get columns() {
				return columns;
			},
			get getRowId() {
				return getRowId;
			},
			get grouping() {
				return grouping;
			},
			set grouping(next) {
				grouping = next;
			},
			get sort() {
				return sort;
			},
			set sort(next) {
				sort = next;
			},
			get sortGroups() {
				return sortGroups;
			},
			set sortGroups(next) {
				sortGroups = next;
			},
			get filters() {
				return filters;
			},
			set filters(next) {
				filters = next;
			},
			get query() {
				return query;
			},
			set query(next) {
				query = next;
			},
			get hidden() {
				return hidden;
			},
			set hidden(next) {
				hidden = next;
			},
			get order() {
				return order;
			},
			set order(next) {
				order = next;
			},
			get widths() {
				return widths;
			},
			set widths(next) {
				widths = next;
			},
			get density() {
				return density;
			},
			set density(next) {
				density = next;
			},
			get subtotals() {
				return subtotals;
			},
			set subtotals(next) {
				subtotals = next;
			},
			get selection() {
				return selection;
			},
			set selection(next) {
				selection = next;
			},
			get defaultLevel() {
				return defaultLevel;
			},
			get keepEmpty() {
				return keepEmpty;
			},
			get noun() {
				return noun;
			},
			get removable() {
				return removable;
			},
			get createRow() {
				return createRow;
			},
			get onChange() {
				return onChange;
			},
			get manual() {
				return manual;
			},
			get rowCount() {
				return rowCount;
			},
			get loading() {
				return loading;
			},
			get totals() {
				return totals;
			},
			get facets() {
				return facets;
			}
		})
	);

	// On the grid, not the page: another grid beside it has an undo of its own.
	function undoKeys(event: KeyboardEvent & { currentTarget: EventTarget & HTMLDivElement }) {
		onkeydown?.(event);
		if (event.defaultPrevented || event.altKey || !(event.metaKey || event.ctrlKey)) return;
		if (event.key.toLowerCase() !== 'z') return;
		// A field has an undo of its own.
		if ((event.target as Element).closest('input, textarea, [contenteditable]')) return;
		event.preventDefault();
		if (event.shiftKey) grid.redo();
		else grid.undo();
	}
</script>

<div
	bind:this={ref}
	data-slot="data-grid"
	aria-busy={loading || undefined}
	class={cn('relative flex min-w-0 flex-col gap-3 rounded-lg border bg-background p-3', className)}
	{...restProps}
	onkeydown={undoKeys}
>
	{@render children?.(grid)}
</div>

<FilterPopup
	bind:open={grid.filtering}
	bind:filters={grid.filters}
	{columns}
	{rows}
	searched={grid.searched}
	facets={grid.facetList}
/>
