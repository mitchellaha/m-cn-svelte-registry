<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import type { WithElementRef } from '#lib/utils.js';
	import type { Density } from '$lib/registry/ui/data-grid/index.js';
	import type {
		Aggregate,
		CellRef,
		CellStatus,
		ColumnFilter,
		RecordTableData,
		RecordView,
		RowMenuTarget,
		SortState
	} from './types.js';

	export type RecordTableProps<T> = WithElementRef<
		Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'hidden' | 'aria-label'>
	> & {
		/** `columns[0]` is the record's title: it stays pinned and cannot move or hide. */
		data: RecordTableData<T>;
		getRowId: (row: T) => string;
		/** Ids of the checked rows. Bindable. */
		selection?: string[];
		/** Bindable. */
		sort?: SortState;
		/** Ids of the columns that move, in display order. Bindable. Defaults to the order of `data.columns`. */
		order?: string[];
		/** Ids of the columns that do not show. Bindable. */
		hidden?: string[];
		/** Bindable. */
		filters?: ColumnFilter[];
		/** Bindable. */
		density?: Density;
		/** Widths the user set by dragging a header edge, in pixels by column id. Bindable. */
		widths?: Record<string, number>;
		/** The search text. Bindable. */
		query?: string;
		/** Named views for the picker in the toolbar. Picking one sets sort, filters, columns and density. */
		views?: RecordView[];
		/**
		 * The id of the view last picked. Bindable. The picker reads "Custom view" once sort, filters,
		 * columns or a density the view names no longer match it.
		 */
		view?: string;
		/** "Save as new view" was picked. You get what the table shows now; name it and add it to `views`. */
		onViewSave?: (state: Omit<RecordView, 'id' | 'name'>) => void;
		/** The file name of the CSV the Export button saves, without `.csv`. `null` leaves the button out. */
		exportName?: string | null;
		/** An edit was made. Write `value` into your rows; the table does not change `data`. */
		onCellCommit?: (
			rowId: string,
			columnId: string,
			value: string | number | boolean | null
		) => void;
		/** The title chip was pressed, or Enter on the title cell. */
		onRowOpen?: (rowId: string) => void;
		/** A cell that is not editable was pressed. */
		onCellOpen?: (rowId: string, columnId: string) => void;
		/** The row shown as open, for example in a side panel. */
		openRowId?: string | null;
		onActiveCellChange?: (cell: CellRef | null) => void;
		/**
		 * The cell with the ring, which the arrow keys move. Bindable: set it to move the ring and
		 * bring its row into view. Focus follows only when it is already in the grid.
		 */
		activeCell?: CellRef | null;
		/** "Filter" was picked in a column menu. Return true to open your own filter instead. */
		onColumnFilter?: (columnId: string) => boolean | void;
		/** A saving dot or a saved check mark per cell. */
		cellStatus?: CellStatus;
		/** Items of the right-click menu (also Shift+F10). Use `ContextMenu.Item`. */
		rowMenu?: Snippet<[RowMenuTarget]>;
		/** Sits in the bar above the grid, after the search box. */
		toolbar?: Snippet;
		/**
		 * A second header row. `filled` is how much of the column holds a value (0 to 1, over the
		 * rows that show), which `RecordFill` draws as a bar.
		 */
		headerExtra?: Snippet<[{ columnId: string; filled: number }]>;
		/** A last row under the records, like "+ Add row". */
		footer?: Snippet;
		/** Shown when there are no rows. */
		empty?: Snippet;
		/** Sits in a header cell after the last column. */
		addColumn?: Snippet;
		/**
		 * Fill the height the parent gives instead of stopping at 32rem: the rows scroll inside
		 * whatever room is left. The parent sets the height (or a max-height) and lays the table
		 * out as a flex column.
		 */
		fill?: boolean;
		/** Names the grid for screen readers. */
		'aria-label'?: string;
	};
</script>

<script lang="ts" generics="T">
	import CheckIcon from '@lucide/svelte/icons/check';
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import EyeOffIcon from '@lucide/svelte/icons/eye-off';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import { parseDate } from '@internationalized/date';
	import type { GridCell } from '@ui-sdk/core';
	import { untrack } from 'svelte';
	import { Calendar } from '#lib/components/ui/calendar/index.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import * as ContextMenu from '#lib/components/ui/context-menu/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import * as Popover from '#lib/components/ui/popover/index.js';
	import { cn } from '#lib/utils.js';
	import * as DataGrid from '$lib/registry/ui/data-grid/index.js';
	import { createDragSelect } from './drag-select.js';
	import {
		cellText,
		chipVariant,
		columnWidth,
		minWidthOf,
		dayOf,
		editText,
		filterRows,
		isLive,
		fromControl,
		inputAttrs,
		inputKind,
		isEmpty,
		isNumeric,
		parseEdit,
		searchRows,
		sortRows,
		textEditable,
		toCsv,
		viewMatches
	} from './logic.js';
	import OptionPicker from './option-picker.svelte';
	import RecordAggregates from './record-aggregates.svelte';
	import RecordCell from './record-cell.svelte';
	import RecordFilterBar from './record-filter-bar.svelte';
	import RecordFilterEditor from './record-filter-editor.svelte';
	import {
		RecordGrid,
		RecordGridCell,
		RecordGridColumn,
		createRecordGridController
	} from './record-grid.js';
	import RecordToolbar from './record-toolbar.svelte';
	import ColumnResizer from './column-resizer.svelte';
	import RecordHeader, { type HeaderAction } from './record-header.svelte';
	import type { FilterOperator, RecordColumn } from './types.js';
	import { createVirtualRows } from './virtual-rows.svelte.js';

	let {
		ref = $bindable(null),
		data,
		getRowId,
		selection = $bindable([]),
		sort = $bindable(null),
		order = $bindable(),
		hidden = $bindable([]),
		filters = $bindable([]),
		density = $bindable('comfortable'),
		widths = $bindable({}),
		query = $bindable(''),
		views,
		view = $bindable(),
		onViewSave,
		exportName = 'records',
		onCellCommit,
		onRowOpen,
		onCellOpen,
		openRowId = null,
		onActiveCellChange,
		activeCell = $bindable(null),
		onColumnFilter,
		cellStatus,
		rowMenu,
		toolbar,
		headerExtra,
		footer,
		empty,
		addColumn,
		fill = false,
		class: className,
		'aria-label': ariaLabel = 'Records',
		...restProps
	}: RecordTableProps<T> = $props();

	const SELECT_WIDTH = 32;
	const ADD_WIDTH = 160;
	const HIDDEN_WIDTH = 52;
	const uid = $props.id();
	const controller = createRecordGridController();

	// Opaque backgrounds on the cells, not the row: pinned cells must hide what scrolls under them.
	const LINE = 'shrink-0 border-r border-b bg-background';
	const TINT = 'bg-[color-mix(in_oklch,var(--primary)_7%,var(--background))]';
	const BODY = cn(
		LINE,
		'group-hover/row:bg-muted group-data-ctx/row:bg-muted group-data-open/row:bg-accent',
		'group-aria-selected/row:bg-[color-mix(in_oklch,var(--primary)_7%,var(--background))]'
	);
	const CELL = cn(
		BODY,
		'group/cell relative flex cursor-pointer items-center gap-1 px-2 whitespace-nowrap outline-none data-editing:z-20',
		'data-selected:bg-[color-mix(in_oklch,var(--primary)_12%,var(--background))]!',
		'data-active:ring-1 data-active:ring-primary data-active:ring-inset focus-visible:ring-1 focus-visible:ring-primary focus-visible:ring-inset'
	);
	const TITLE_CHIP =
		'inline-flex h-5 max-w-full min-w-0 items-center gap-1 rounded-sm bg-foreground/[0.06] px-1';
	const GRABBED =
		'before:pointer-events-none before:absolute before:inset-y-0 before:-left-px before:z-10 before:w-0.5 before:bg-primary';

	// ── Columns ──────────────────────────────────────────────────────────────
	const pinned = $derived(data.columns.at(0));
	const byId = $derived(new Map(data.columns.map((c) => [c.id, c])));
	// Ids named in `order` first, then any it leaves out, so a new column still shows.
	const orderOf = (ids: string[] = []) =>
		[...new Set([...ids, ...data.columns.map((c) => c.id)])].filter(
			(id) => byId.has(id) && id !== pinned?.id
		);
	const fullOrder = $derived(orderOf(order));
	const movableIds = $derived(fullOrder.filter((id) => !hidden.includes(id)));
	const columnsFor = (ids: string[]) => [
		...(pinned ? [pinned] : []),
		...ids.flatMap((id) => byId.get(id) ?? [])
	];
	const visible = $derived(columnsFor(movableIds));
	const hiddenColumns = $derived(data.columns.filter((c) => c !== pinned && hidden.includes(c.id)));
	const trailingWidth = $derived(
		(addColumn ? ADD_WIDTH : 0) + (hiddenColumns.length ? HIDDEN_WIDTH : 0)
	);
	// A column's width before growing: what the user dragged it to, else its own.
	const baseWidth = (column: RecordColumn<T>) =>
		Math.max(minWidthOf(column), widths[column.id] ?? columnWidth(column));
	const baseTotal = $derived(
		SELECT_WIDTH + visible.reduce((total, c) => total + baseWidth(c), 0) + trailingWidth
	);
	// The viewport's inner width. The grow column takes what the others leave, so no blank
	// filler shows; a column the user has resized keeps its width and no longer grows.
	let viewportWidth = $state(0);
	const grower = $derived(visible.find((c) => c.grow && widths[c.id] === undefined));
	const spare = $derived(grower ? Math.max(0, Math.floor(viewportWidth - baseTotal)) : 0);
	const widthOf = (column: RecordColumn<T>) => baseWidth(column) + (column === grower ? spare : 0);
	const pinnedWidth = $derived(pinned ? widthOf(pinned) : 0);
	const width = $derived(baseTotal + spare);

	function resize(column: RecordColumn<T>, px: number) {
		widths = { ...widths, [column.id]: px };
	}
	function resetWidth(column: RecordColumn<T>) {
		widths = Object.fromEntries(Object.entries(widths).filter(([id]) => id !== column.id));
	}

	// A new order for the columns that show; hidden ones keep their place.
	function reorder(next: string[]) {
		const queue = [...next];
		order = fullOrder.map((id) => (hidden.includes(id) ? id : (queue.shift() ?? id)));
	}

	function headerAction(
		column: RecordColumn<T>,
		action: HeaderAction,
		trigger: HTMLElement | null
	) {
		const i = movableIds.indexOf(column.id);
		if (action === 'asc' || action === 'desc') sort = { columnId: column.id, direction: action };
		else if (action === 'clear-sort') sort = null;
		else if (action === 'hide') hidden = [...hidden, column.id];
		else if (action === 'filter') {
			requestFilter(column.id, trigger);
		} else if (i >= 0) {
			const to = action === 'left' ? i - 1 : i + 1;
			if (to < 0 || to >= movableIds.length) return;
			const next = movableIds.filter((id) => id !== column.id);
			next.splice(to, 0, column.id);
			reorder(next);
		}
	}

	// ── Rows ─────────────────────────────────────────────────────────────────
	// With no search text, showing or moving a column does not work the rows out again.
	const searched = $derived(query.trim() ? searchRows(data.rows, visible, query) : data.rows);
	const filtered = $derived(filterRows(searched, data.columns, filters));
	const rows = $derived(sortRows(filtered, data.columns, sort));
	const rowIds = $derived(rows.map(getRowId));
	// Per column, the share of the rows that show which hold a value. Only worked out when the second header row shows.
	const filled = $derived.by(() => {
		const share: Record<string, number> = {};
		if (!headerExtra) return share;
		for (const column of visible) {
			let count = 0;
			for (const row of filtered) if (!isEmpty(column.accessor(row))) count++;
			share[column.id] = filtered.length ? count / filtered.length : 0;
		}
		return share;
	});
	const headRows = $derived(headerExtra ? 2 : 1);
	const rowHeight = $derived(density === 'compact' ? 28 : 32);

	let viewport = $state<HTMLElement | null>(null);
	let active = $state<GridCell | null>(null);
	const virtual = createVirtualRows({
		count: () => rows.length,
		rowHeight: () => rowHeight,
		keep: () => active?.row ?? null
	});

	const refAt = (cell: GridCell | null): CellRef | null => {
		const rowId = cell ? rowIds[cell.row] : undefined;
		const column = cell ? visible[cell.col] : undefined;
		return rowId !== undefined && column ? { rowId, columnId: column.id } : null;
	};
	const sameRef = (a: CellRef | null, b: CellRef | null) =>
		a?.rowId === b?.rowId && a?.columnId === b?.columnId;

	// The grid reports every change, also when a search or a filter leaves fewer rows than the active one.
	function activeChange(cell: GridCell | null) {
		active = cell;
		const ref = refAt(cell);
		if (!sameRef(ref, activeCell)) activeCell = ref;
		onActiveCellChange?.(ref);
	}

	// Keeps `activeCell` and the ring on one cell. The ring holds its place, not its record.
	function placeActive(external: boolean) {
		const want = activeCell;
		const at = refAt(active);
		// Past the last row or column: the grid moves the ring back in and reports it.
		if (sameRef(want, at) || (active && !at)) return;
		const row = want ? rowIds.indexOf(want.rowId) : -1;
		const col = want ? visible.findIndex((c) => c.id === want.columnId) : -1;
		if (row >= 0 && col >= 0 && (external || !active)) {
			if (viewport?.contains(document.activeElement)) controller.focusCell({ row, col });
			else controller.setActive({ row, col });
		} else if (active) {
			// A cell that does not show, or a sort put another record under the ring.
			activeCell = at;
			onActiveCellChange?.(at);
		}
	}
	// `activeCell` was set from outside.
	$effect(() => {
		void activeCell;
		untrack(() => placeActive(true));
	});
	// The rows or columns changed under the ring.
	$effect(() => {
		void rowIds;
		void visible;
		untrack(() => placeActive(false));
	});

	// ── Row selection ────────────────────────────────────────────────────────
	// While a drag runs, the selection shows only here. The parent gets it once, on release.
	let dragSelection = $state<string[] | null>(null);
	const shown = $derived(new Set(dragSelection ?? selection));
	const allSelected = $derived(rowIds.length > 0 && rowIds.every((id) => shown.has(id)));
	const someSelected = $derived(rowIds.some((id) => shown.has(id)));

	const dragSelect = createDragSelect({
		ids: () => rowIds,
		selection: () => selection,
		setSelection: (ids) => (selection = ids),
		preview: (ids) => (dragSelection = ids),
		viewport: () => viewport
	});
	$effect(() => dragSelect.destroy);

	function toggleRow(id: string) {
		selection = selection.includes(id) ? selection.filter((s) => s !== id) : [...selection, id];
	}

	function toggleAll() {
		const ids = new Set(rowIds);
		selection = allSelected
			? selection.filter((id) => !ids.has(id))
			: [...new Set([...selection, ...rowIds])];
	}

	// ── Footer figures ───────────────────────────────────────────────────────
	let chosen = $state<Record<string, Aggregate>>({});

	// ── Editing ──────────────────────────────────────────────────────────────
	let editing = $state<{ rowId: string; columnId: string; text: string } | null>(null);
	let picking = $state<{ rowId: string; columnId: string; anchor: HTMLElement } | null>(null);
	const pickingColumn = $derived(picking ? byId.get(picking.columnId) : undefined);
	const pickingRow = $derived(picking && rows.find((r) => getRowId(r) === picking?.rowId));
	// The cell that gets focus back when a picker or the filter popup closes.
	let returnTo: GridCell | null = null;

	function startEdit(
		row: T,
		column: RecordColumn<T>,
		cell: HTMLElement,
		at: GridCell,
		typed?: string
	) {
		const rowId = getRowId(row);
		if (!column.editable) return onCellOpen?.(rowId, column.id);
		if (column.type === 'boolean') {
			onCellCommit?.(rowId, column.id, column.accessor(row) !== true);
		} else if (column.options || column.type === 'date') {
			returnTo = at;
			picking = { rowId, columnId: column.id, anchor: cell };
		} else {
			editing = { rowId, columnId: column.id, text: typed ?? editText(column, row) };
		}
	}

	function finishEdit(commit: boolean, move?: GridCell) {
		const edit = editing;
		if (!edit) return;
		editing = null;
		const column = byId.get(edit.columnId);
		const row = rows.find((r) => getRowId(r) === edit.rowId);
		if (commit && column && row && edit.text !== editText(column, row)) {
			const value = parseEdit(column, edit.text);
			// Text that is not a number leaves a numeric cell as it was.
			if (value !== null || !edit.text.trim()) onCellCommit?.(edit.rowId, edit.columnId, value);
		}
		if (move) controller.focusCell(move);
	}

	function cellKeydown(event: KeyboardEvent, row: T, column: RecordColumn<T>, at: GridCell) {
		// Keys from the editor or the title chip inside the cell are theirs.
		if (event.target !== event.currentTarget) return;
		const cell = event.currentTarget as HTMLElement;
		const plain = !event.ctrlKey && !event.metaKey && !event.altKey;
		if (event.key === 'Enter' && at.col === 0 && onRowOpen) {
			event.preventDefault();
			onRowOpen(getRowId(row));
		} else if (event.key === 'Enter' || event.key === 'F2') {
			event.preventDefault();
			startEdit(row, column, cell, at);
		} else if (event.key === ' ' && plain && !event.shiftKey) {
			// Space ticks the row, as its checkbox would. On an editable yes/no cell it flips the value.
			event.preventDefault();
			if (column.editable && column.type === 'boolean') startEdit(row, column, cell, at);
			else toggleRow(getRowId(row));
		} else if ((event.key === 'Backspace' || event.key === 'Delete') && column.editable) {
			event.preventDefault();
			// The same value as clearing the cell in its editor.
			const cleared =
				column.type === 'boolean' ? false : column.options ? null : parseEdit(column, '');
			onCellCommit?.(getRowId(row), column.id, cleared);
		} else if (
			event.key.length === 1 &&
			plain &&
			column.editable &&
			!column.options &&
			textEditable(column.type)
		) {
			event.preventDefault();
			startEdit(row, column, cell, at, event.key);
		}
	}

	function cellClick(event: MouseEvent, row: T, column: RecordColumn<T>, at: GridCell) {
		// Shift and Cmd/Ctrl clicks extend the block of cells; the chip and the editor have their own clicks.
		if (event.shiftKey || event.metaKey || event.ctrlKey) return;
		if (fromControl(event, event.currentTarget as Element)) return;
		startEdit(row, column, event.currentTarget as HTMLElement, at);
	}

	function editorKeydown(event: KeyboardEvent, at: GridCell) {
		// Keys typed in the editor do not reach the grid.
		event.stopPropagation();
		if (event.key === 'Tab') {
			event.preventDefault();
			const col = Math.max(0, Math.min(at.col + (event.shiftKey ? -1 : 1), visible.length - 1));
			finishEdit(true, { row: at.row, col });
		} else if (event.key === 'Escape') {
			event.preventDefault();
			finishEdit(false, at);
		}
	}

	function focusEditor(input: HTMLInputElement) {
		input.focus();
		input.setSelectionRange(input.value.length, input.value.length);
	}

	// ── Filters ──────────────────────────────────────────────────────────────
	// The open filter popup. `filterId` names the filter that Apply replaces; `initial` is what the
	// editor starts from, read once when it opens; `switched` marks a filter moved to another
	// column or operator, which an empty Apply leaves as it was; `opened` keys the editor.
	type FilterStart = { operator: FilterOperator; value: string };
	let filtering = $state.raw<{
		columnId: string;
		filterId?: string;
		initial?: FilterStart;
		switched: boolean;
		anchor: Element | null;
		opened: number;
	} | null>(null);
	// Gets focus back when the filter popup closes: a column's menu button or a chip's segment.
	let filterOpener: HTMLElement | null = null;
	let filterContent = $state<HTMLElement | null>(null);
	const filteringColumn = $derived(filtering ? byId.get(filtering.columnId) : undefined);

	// The parent may take a column's filter over; otherwise the popup opens, on the column's own
	// filter if it has one, so Apply edits it instead of adding a second.
	function requestFilter(columnId: string, opener: HTMLElement | null) {
		if (onColumnFilter?.(columnId)) return;
		openFilter(columnId, opener, filters.find((f) => f.columnId === columnId)?.id);
	}

	/** `start` replaces the saved value, for a filter switched to another column or operator. */
	function openFilter(
		columnId: string,
		opener: HTMLElement | null,
		filterId?: string,
		start?: FilterStart
	) {
		returnTo = null;
		filterOpener = opener;
		const saved = filters.find((f) => f.id === filterId);
		filtering = {
			columnId,
			filterId,
			initial: start ?? (saved?.columnId === columnId ? saved : undefined),
			switched: !!start,
			// Under a column, the popup lines up with the whole header cell.
			anchor: opener?.closest('[data-th]') ?? opener,
			opened: Date.now()
		};
	}

	// Apply writes the filter and closes. One with no value is not kept, so applying an empty pick
	// or empty text removes it, and the chip bar never shows an empty filter.
	function applyFilter(operator: FilterOperator, value: string) {
		if (!filtering) return;
		const { columnId, filterId, switched } = filtering;
		filtering = null;
		const existing = filters.find((f) => f.id === filterId);
		if (!isLive({ operator, value })) {
			if (existing && !switched) filters = filters.filter((f) => f.id !== existing.id);
			return;
		}
		const next = {
			id: existing?.id ?? `f-${columnId}-${Date.now().toString(36)}`,
			columnId,
			operator,
			value
		};
		// One filter per column: a filter moved onto a column replaces the one already there.
		const kept = filters.filter((f) => f.id === next.id || f.columnId !== columnId);
		filters = existing ? kept.map((f) => (f.id === existing.id ? next : f)) : [...kept, next];
	}

	function clearFilter() {
		const id = filtering?.filterId;
		if (id) filters = filters.filter((f) => f.id !== id);
		filtering = null;
	}

	// What the list in the editor counts: the rows every other filter lets through, leaving out
	// this column's and the one Apply replaces.
	const facetRows = $derived(
		filtering
			? filterRows(
					searched,
					data.columns,
					filters.filter((f) => f.columnId !== filtering?.columnId && f.id !== filtering?.filterId)
				)
			: []
	);

	// ── Views and export ─────────────────────────────────────────────────────
	function pickView(next: RecordView) {
		sort = next.sort ?? null;
		filters = next.filters ?? [];
		hidden = next.hidden ?? [];
		order = next.order;
		if (next.density) density = next.density;
		view = next.id;
	}

	// The picker names a view only while the table still shows what the view says.
	const picked = $derived(views?.find((v) => v.id === view));
	const edited = $derived(
		!!picked &&
			!viewMatches(
				{ ...picked, order: orderOf(picked.order) },
				{ sort, filters, hidden, order: fullOrder, density }
			)
	);

	function exportCsv() {
		// The mark at the start makes a spreadsheet read the file as UTF-8.
		const url = URL.createObjectURL(
			new Blob(['\uFEFF', toCsv(rows, visible)], { type: 'text/csv;charset=utf-8' })
		);
		const link = document.createElement('a');
		link.href = url;
		link.download = `${exportName}.csv`;
		link.click();
		// Some browsers start the download after the click returns.
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}

	// ── Row menu ─────────────────────────────────────────────────────────────
	let menuTarget = $state<RowMenuTarget | null>(null);

	// Runs before the menu's own handler. Outside the rows, and in an editor, the browser keeps its menu.
	function findMenuTarget(event: MouseEvent) {
		const el = event.target as Element;
		const rowId = el.closest<HTMLElement>('[data-row-id]')?.dataset.rowId;
		if (!rowId || el.closest('input, textarea')) return event.stopPropagation();
		const picked = new Set(selection);
		menuTarget = {
			rowId,
			columnId: el.closest<HTMLElement>('[data-col]')?.dataset.col ?? null,
			rowIds: picked.has(rowId) ? rowIds.filter((id) => picked.has(id)) : [rowId]
		};
	}

	// Shift+F10 and the menu key open the menu for the focused cell, at the cell.
	function menuKey(event: KeyboardEvent) {
		if (!((event.shiftKey && event.key === 'F10') || event.key === 'ContextMenu')) return;
		const el = event.target as HTMLElement;
		if (!el.closest('[data-row-id]') || el.closest('input, textarea')) return;
		event.preventDefault();
		const box = el.getBoundingClientRect();
		el.dispatchEvent(
			new MouseEvent('contextmenu', {
				bubbles: true,
				cancelable: true,
				clientX: box.left + 8,
				clientY: box.bottom
			})
		);
	}
</script>

{#snippet resizer(column: RecordColumn<T>)}
	<ColumnResizer
		width={widthOf(column)}
		min={minWidthOf(column)}
		label={column.header}
		onResize={(px) => resize(column, px)}
		onReset={() => resetWidth(column)}
	/>
{/snippet}

{#snippet headerRows(order: string[], grabbed: string | null)}
	{@const columns = columnsFor(order)}
	<div role="rowgroup" class="sticky top-0 z-30 font-medium text-muted-foreground">
		<div role="row" aria-rowindex={1} class="flex h-8">
			<div
				role="columnheader"
				class={cn(LINE, 'sticky left-0 z-10 grid place-content-center')}
				style:width="{SELECT_WIDTH}px"
			>
				<Checkbox
					checked={allSelected}
					indeterminate={someSelected && !allSelected}
					onCheckedChange={toggleAll}
					aria-label="Select all"
					class="size-3.5"
				/>
			</div>
			{#each columns as column, c (column.id)}
				{@const sorted = sort?.columnId === column.id ? sort.direction : undefined}
				{@const ariaSort = sorted ? (sorted === 'asc' ? 'ascending' : 'descending') : undefined}
				{#if c === 0}
					<div
						role="columnheader"
						data-th={column.id}
						aria-sort={ariaSort}
						class={cn(LINE, 'group/head sticky z-10 flex')}
						style="width: {widthOf(column)}px; left: {SELECT_WIDTH}px"
					>
						<RecordHeader
							{column}
							pinned
							{sort}
							instructionsId="{uid}-move"
							onAction={(action, trigger) => headerAction(column, action, trigger)}
						/>
						{@render resizer(column)}
					</div>
				{:else}
					<RecordGridColumn
						value={column.id}
						data-th={column.id}
						aria-sort={ariaSort}
						style="width: {widthOf(column)}px"
						class={cn(
							LINE,
							'group/head relative flex',
							'data-dragging:*:opacity-45 data-grabbed:bg-[color-mix(in_oklch,var(--primary)_7%,var(--background))]',
							grabbed === column.id && GRABBED,
							'data-drag-preview:rounded-sm data-drag-preview:border data-drag-preview:border-primary data-drag-preview:opacity-95 data-drag-preview:shadow-md'
						)}
					>
						<RecordHeader
							{column}
							first={c === 1}
							last={c === columns.length - 1}
							{sort}
							grabbed={grabbed === column.id}
							instructionsId="{uid}-move"
							onAction={(action, trigger) => headerAction(column, action, trigger)}
						/>
						{@render resizer(column)}
					</RecordGridColumn>
				{/if}
			{/each}
			{#if trailingWidth}
				<div
					role="columnheader"
					aria-label="Columns"
					class={cn(LINE, 'flex items-center')}
					style:width="{trailingWidth}px"
				>
					{@render addColumn?.()}
					{#if hiddenColumns.length}
						<DropdownMenu.Root>
							<DropdownMenu.Trigger
								class={cn(
									'ml-auto flex h-full items-center gap-1 px-2 outline-none hover:bg-muted/50 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset aria-expanded:bg-muted',
									addColumn && 'border-l'
								)}
								aria-label="Hidden columns ({hiddenColumns.length})"
							>
								<EyeOffIcon class="size-3.5" />{hiddenColumns.length}
							</DropdownMenu.Trigger>
							<DropdownMenu.Content align="end" sideOffset={2} class="min-w-48">
								<DropdownMenu.Group>
									<DropdownMenu.Label>Hidden columns ({hiddenColumns.length})</DropdownMenu.Label>
									{#each hiddenColumns as column (column.id)}
										<DropdownMenu.Item
											onSelect={() => (hidden = hidden.filter((id) => id !== column.id))}
										>
											{#if column.icon}<column.icon />{/if}
											{column.header}
											<span class="ml-auto pl-3 text-muted-foreground">Show</span>
										</DropdownMenu.Item>
									{/each}
								</DropdownMenu.Group>
							</DropdownMenu.Content>
						</DropdownMenu.Root>
					{/if}
				</div>
			{/if}
			<div role="presentation" class={cn(LINE, 'min-w-0 flex-1 border-r-0')}></div>
		</div>
		{#if headerExtra}
			<div role="row" aria-rowindex={2} class="flex h-6 text-[11.5px] font-normal">
				<div
					role="presentation"
					class={cn(LINE, 'sticky left-0 z-10')}
					style:width="{SELECT_WIDTH}px"
				></div>
				{#each columns as column, c (column.id)}
					<div
						role="columnheader"
						class={cn(LINE, 'flex items-center overflow-hidden px-2', c === 0 && 'sticky z-10')}
						style:width="{widthOf(column)}px"
						style:left={c === 0 ? `${SELECT_WIDTH}px` : undefined}
					>
						{@render headerExtra({ columnId: column.id, filled: filled[column.id] ?? 0 })}
					</div>
				{/each}
				{#if trailingWidth}
					<div role="presentation" class={LINE} style:width="{trailingWidth}px"></div>
				{/if}
				<div role="presentation" class={cn(LINE, 'min-w-0 flex-1 border-r-0')}></div>
			</div>
		{/if}
	</div>
{/snippet}

{#snippet bodyRows(order: string[], grabbed: string | null)}
	{@const columns = columnsFor(order)}
	{#if rows.length === 0}
		<div class="h-40 border-b px-4 py-6">
			<div class="sticky left-4 w-fit max-w-105">
				{#if empty}{@render empty()}{:else}<p class="font-medium">No rows</p>{/if}
			</div>
		</div>
	{/if}
	{#each virtual.items as item, i (rowIds[item.index] ?? item.key)}
		{@const r = item.index}
		{@const row = rows[r]}
		<!-- The space of the rows not rendered above this one. The row kept for focus can sit far from the rest. -->
		{@const before = i > 0 ? virtual.items[i - 1] : undefined}
		{@const gap = item.start - (before ? before.start + before.size : 0)}
		{#if gap > 0}
			<div aria-hidden="true" style:height="{gap}px"></div>
		{/if}
		{#if row !== undefined}
			{@const rowId = rowIds[r]}
			{@const checked = shown.has(rowId)}
			<div
				role="row"
				data-ri={r}
				data-row-id={rowId}
				data-ctx={menuTarget?.rowIds.includes(rowId) ? '' : undefined}
				data-open={openRowId === rowId ? '' : undefined}
				aria-rowindex={r + 1 + headRows}
				aria-selected={checked}
				class="group/row flex"
				style:height="{rowHeight}px"
			>
				<div
					role="presentation"
					class={cn(
						BODY,
						'sticky left-0 z-10 grid touch-pan-y place-content-center',
						'group-data-ctx/row:shadow-[inset_2px_0_0_var(--muted-foreground)]'
					)}
					style:width="{SELECT_WIDTH}px"
					onpointerdown={(event) => dragSelect.pointerdown(event, r)}
				>
					<Checkbox
						{checked}
						onCheckedChange={() => toggleRow(rowId)}
						tabindex={-1}
						aria-label="Select row {r + 1}"
						class="size-3.5"
					/>
				</div>
				{#each columns as column, c (column.id)}
					{@const at = { row: r, col: c }}
					{@const edit =
						editing?.rowId === rowId && editing.columnId === column.id ? editing : null}
					{@const status = cellStatus?.[`${rowId}:${column.id}`]}
					<RecordGridCell
						id="{rowId}\u001f{column.id}"
						row={r}
						col={c}
						data-col={column.id}
						data-editing={edit ? '' : undefined}
						aria-colindex={c + 2}
						style="width: {widthOf(column)}px{c === 0 ? `; left: ${SELECT_WIDTH}px` : ''}"
						class={cn(
							CELL,
							c === 0 && 'sticky z-10',
							grabbed === column.id && cn(TINT, GRABBED, '*:opacity-45')
						)}
						onkeydown={(event: KeyboardEvent) => cellKeydown(event, row, column, at)}
						onclick={(event: MouseEvent) => cellClick(event, row, column, at)}
					>
						{#if c === 0 && onRowOpen}
							<button
								type="button"
								tabindex={-1}
								data-row-open={rowId}
								class={cn(TITLE_CHIP, 'hover:bg-foreground/10')}
								onclick={() => onRowOpen(rowId)}
							>
								<RecordCell {column} {row} />
							</button>
						{:else if c === 0}
							<span class={TITLE_CHIP}>
								<RecordCell {column} {row} />
							</span>
						{:else}
							<RecordCell {column} {row} />
						{/if}

						{#if edit}
							<form
								class="absolute -top-px -left-px z-20 flex h-8.5 w-max max-w-85 min-w-[calc(100%+2px)] cursor-text items-center rounded-sm border border-primary bg-background px-2"
								onsubmit={(event) => {
									event.preventDefault();
									finishEdit(true, at);
								}}
							>
								<input
									bind:value={edit.text}
									{@attach focusEditor}
									{...inputAttrs(inputKind(column))}
									enterkeyhint="done"
									aria-label="{column.header} for {(pinned && cellText(pinned, row)) || 'new row'}"
									class={cn(
										'h-full w-full min-w-30 bg-transparent outline-none pointer-coarse:text-base',
										isNumeric(column) && 'text-right tabular-nums'
									)}
									onkeydown={(event) => editorKeydown(event, at)}
									onblur={() => finishEdit(true)}
								/>
							</form>
						{:else if status}
							<span
								class="record-save pointer-events-none absolute top-1/2 right-1.5 grid size-3 -translate-y-1/2 place-content-center text-muted-foreground"
								data-state={status}
								aria-hidden="true"
							>
								{#if status === 'saved'}<CheckIcon
										class="size-3 text-emerald-600 dark:text-emerald-400"
									/>{/if}
							</span>
						{:else if column.editable && column.type !== 'boolean'}
							<span
								class="pointer-events-none absolute top-1/2 right-1 grid size-5.5 -translate-y-1/2 place-content-center rounded-sm border bg-background text-muted-foreground opacity-0 transition-opacity group-hover/cell:opacity-100 group-data-active/cell:opacity-100"
								aria-hidden="true"
							>
								{#if column.options || column.type === 'date'}
									<ChevronDownIcon class="size-3" />
								{:else}
									<PencilIcon class="size-3" />
								{/if}
							</span>
						{/if}
					</RecordGridCell>
				{/each}
				{#if trailingWidth}
					<div role="presentation" class={BODY} style:width="{trailingWidth}px"></div>
				{/if}
				<div role="presentation" class={cn(BODY, 'min-w-0 flex-1 border-r-0')}></div>
			</div>
		{/if}
	{/each}
	{#if virtual.bottom > 0}
		<div aria-hidden="true" style:height="{virtual.bottom}px"></div>
	{/if}
	{#if footer}
		<div role="row" class="flex" style:height="{rowHeight}px">
			<div
				role="presentation"
				class={cn(LINE, 'sticky left-0 z-10 border-b-0')}
				style:width="{SELECT_WIDTH}px"
			></div>
			<div
				role="gridcell"
				class={cn(LINE, 'sticky z-10 flex items-center border-b-0')}
				style="width: {pinnedWidth || 150}px; left: {SELECT_WIDTH}px"
			>
				{@render footer()}
			</div>
			<div role="presentation" class={cn(LINE, 'min-w-0 flex-1 border-r-0 border-b-0')}></div>
		</div>
	{/if}
{/snippet}

<DataGrid.Panel
	bind:ref
	data-slot="record-table"
	class={cn('overflow-hidden p-0', fill && 'flex min-h-0 flex-col', className)}
	{...restProps}
>
	<RecordToolbar
		columns={columnsFor(fullOrder)}
		bind:hidden
		shownColumns={visible.length}
		rows={rows.length}
		totalRows={data.rows.length}
		selected={selection.length}
		bind:query
		{views}
		view={edited ? undefined : view}
		onViewPick={pickView}
		onViewSave={onViewSave &&
			(() => onViewSave({ sort, filters, hidden, order: fullOrder, density }))}
		onExport={exportName === null ? undefined : exportCsv}
	>
		{@render toolbar?.()}
		{#snippet end()}
			<DataGrid.DisplayMenu bind:density />
		{/snippet}
	</RecordToolbar>

	<RecordFilterBar
		{filters}
		columns={data.columns}
		onEdit={(filter, anchor) => openFilter(filter.columnId, anchor, filter.id)}
		onSwitch={(filter, anchor, columnId, operator) =>
			openFilter(columnId, anchor, filter.id, { operator, value: '' })}
		onChange={(next) => (filters = filters.map((f) => (f.id === next.id ? next : f)))}
		onRemove={(id) => (filters = filters.filter((f) => f.id !== id))}
		onClear={() => (filters = [])}
	/>

	<p id="{uid}-move" class="sr-only">
		Press Space or Enter to pick up the column. Use the arrow keys to move it, Space to drop it and
		Escape to cancel.
	</p>

	<div
		bind:this={viewport}
		bind:clientWidth={viewportWidth}
		{@attach virtual.connect}
		class={cn(
			'isolate [scrollbar-width:thin] overflow-auto text-[13px] data-drag-selecting:cursor-ns-resize data-drag-selecting:select-none',
			fill ? 'min-h-0 flex-initial' : 'max-h-128'
		)}
		style:scroll-padding="{headerExtra ? 56 : 32}px 0 32px {SELECT_WIDTH + pinnedWidth}px"
	>
		<RecordGrid
			rows={rows.length}
			pinned={pinned ? 1 : 0}
			pageSize={10}
			order={movableIds}
			onOrderChange={reorder}
			cellText={(cell: GridCell) => cellText(visible[cell.col], rows[cell.row])}
			reveal={(cell: GridCell) => virtual.scrollToIndex(cell.row)}
			onActiveChange={activeChange}
			label={(key: string) => byId.get(key)?.header}
			{controller}
			aria-label={ariaLabel}
			aria-rowcount={rows.length + headRows}
			aria-colcount={visible.length + 1}
			style="width: {width}px"
			class="min-w-full"
		>
			{#snippet children(state)}
				{@render headerRows(state.order, state.grabbed)}
				{#if rowMenu}
					<ContextMenu.Root
						onOpenChangeComplete={(open) => {
							// After the close animation, or the menu fades out empty.
							if (!open) menuTarget = null;
						}}
					>
						<ContextMenu.Trigger>
							<div
								role="presentation"
								class="contents"
								oncontextmenucapture={findMenuTarget}
								onkeydowncapture={menuKey}
							>
								{@render bodyRows(state.order, state.grabbed)}
							</div>
						</ContextMenu.Trigger>
						<ContextMenu.Content class="min-w-48">
							{#if menuTarget}{@render rowMenu(menuTarget)}{/if}
						</ContextMenu.Content>
					</ContextMenu.Root>
				{:else}
					{@render bodyRows(state.order, state.grabbed)}
				{/if}
			{/snippet}
		</RecordGrid>

		<RecordAggregates
			columns={visible}
			{rows}
			bind:chosen
			{width}
			{widthOf}
			selectWidth={SELECT_WIDTH}
			{trailingWidth}
			cellClass={LINE}
		/>
	</div>
</DataGrid.Panel>

<!-- One picker for every cell with options, anchored to the cell being edited. -->
<Popover.Root
	open={picking !== null}
	onOpenChange={(open) => {
		if (!open) picking = null;
	}}
>
	<Popover.Content
		customAnchor={picking?.anchor}
		align="start"
		sideOffset={2}
		class={cn('gap-0 p-0', pickingColumn?.type === 'date' ? 'w-auto' : 'w-56')}
		onCloseAutoFocus={(event) => {
			event.preventDefault();
			if (returnTo) controller.focusCell(returnTo);
		}}
	>
		{#if picking && pickingColumn?.type === 'date' && !pickingColumn.options}
			{@const day = pickingRow ? dayOf(pickingColumn.accessor(pickingRow)) : ''}
			<Calendar
				type="single"
				value={day ? parseDate(day) : undefined}
				onValueChange={(next) => {
					if (picking && next) onCellCommit?.(picking.rowId, picking.columnId, next.toString());
					picking = null;
				}}
				captionLayout="dropdown"
				initialFocus
			/>
		{:else if picking && pickingColumn?.options}
			{@const value = pickingRow ? pickingColumn.accessor(pickingRow) : null}
			<OptionPicker
				options={pickingColumn.options}
				value={isEmpty(value) ? null : String(value)}
				variant={chipVariant(pickingColumn)}
				aria-label={pickingColumn.header}
				onPick={(next) => {
					if (picking) onCellCommit?.(picking.rowId, picking.columnId, next);
					picking = null;
				}}
			/>
		{/if}
	</Popover.Content>
</Popover.Root>

<Popover.Root
	open={filtering !== null}
	onOpenChange={(open) => {
		if (!open) filtering = null;
	}}
>
	<Popover.Content
		bind:ref={filterContent}
		customAnchor={filtering?.anchor}
		align="start"
		class="w-72"
		onOpenAutoFocus={(event) => {
			event.preventDefault();
			filterContent?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
		}}
		onCloseAutoFocus={(event) => {
			event.preventDefault();
			// Bits remounts the focus scope while the popup opens, which also fires this. Only a real
			// close hands focus back; otherwise it would pull focus out of the field just opened.
			if (filtering) return;
			filterOpener?.focus();
		}}
	>
		{#if filtering && filteringColumn}
			{#key filtering.opened}
				<RecordFilterEditor
					column={filteringColumn}
					initial={filtering.initial}
					all={data.rows}
					rows={facetRows}
					onApply={applyFilter}
					onClear={clearFilter}
				/>
			{/key}
		{/if}
	</Popover.Content>
</Popover.Root>

<style>
	/* Saving: a dot that only shows after 150ms, so a fast save shows the check mark alone. */
	.record-save[data-state='saving']::before {
		content: '';
		width: 5px;
		height: 5px;
		border-radius: 50%;
		background: currentColor;
		animation:
			record-save-in 150ms ease-out 150ms both,
			record-save-pulse 800ms ease-in-out 300ms infinite alternate;
	}
	.record-save[data-state='saved'] {
		animation: record-save-out 300ms ease-out 700ms both;
	}
	@keyframes record-save-in {
		from {
			opacity: 0;
		}
	}
	@keyframes record-save-pulse {
		to {
			opacity: 0.35;
		}
	}
	@keyframes record-save-out {
		to {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.record-save[data-state='saving']::before {
			animation: record-save-in 150ms ease-out 150ms both;
		}
	}
</style>
