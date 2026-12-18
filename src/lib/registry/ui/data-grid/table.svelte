<!-- The table: flat rows under bars that carry each section's totals and stick while you scroll. -->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import type { WithElementRef } from '#lib/utils.js';

	export type TableProps<T> = WithElementRef<Omit<HTMLAttributes<HTMLDivElement>, 'children'>> & {
		/** What the table holds, for a screen reader. */
		'aria-label': string;
		/**
		 * Items of the right-click menu (also Shift+F10). Gets the row, or every ticked row when it is
		 * one of them.
		 */
		rowMenu?: Snippet<[T[]]>;
		/**
		 * The address of a row's own page, if it has one. The title becomes a link, and a click on any cell that cannot
		 * be edited follows it. The title is then edited from its pencil, with F2 or by typing.
		 */
		rowHref?: (row: T) => string | null | undefined;
		/** Shown instead of the rows when there are none. */
		empty?: Snippet;
	};
</script>

<script lang="ts" generics="T">
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import { textToCells, type CellBounds, type GridCell } from '@ui-sdk/core';
	import { tick } from 'svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import * as ContextMenu from '#lib/components/ui/context-menu/index.js';
	import { cn } from '#lib/utils.js';
	import { CellGrid, CellGridCell, CellGridColumn, createCellGridController } from './cell-grid.js';
	import CellEditor from './cell-editor.svelte';
	import CellPicker from './cell-picker.svelte';
	import Cell from './cell.svelte';
	import ColumnHeader, { type HeaderAction } from './column-header.svelte';
	import ColumnResizer from './column-resizer.svelte';
	import { createColumnWidths } from './column-widths.svelte.js';
	import { createDragSelect } from './drag-select.js';
	import GroupLabel from './group-label.svelte';
	import { keepCellFocus } from './keep-focus.svelte.js';
	import {
		cellText,
		editText,
		editorOf,
		fromControl,
		isLive,
		isNumeric,
		menuKey,
		minWidthOf,
		moveBy,
		optionLabel,
		parseEdit,
		isFilterable,
		isSortable
	} from './logic.js';
	import { useGrid, type GridGroup, type GridLine } from './state.svelte.js';
	import type { CellRef, GridColumn } from './types.js';
	import { createVirtualRows } from './virtual-rows.svelte.js';

	let {
		ref = $bindable(null),
		class: className,
		'aria-label': ariaLabel,
		rowMenu,
		rowHref,
		empty,
		onscroll,
		onpaste,
		...restProps
	}: TableProps<T> = $props();

	const grid = useGrid<T>();
	const uid = $props.id();

	// The checkbox column, and the header line. Over the header line the bands, when there are any.
	const SELECT = 32;
	const HEADER = 32;
	const BANDS = 28;
	const columns = $derived(grid.shown);
	const row = $derived(grid.rowHeight);
	const lines = $derived(grid.lines);
	const levels = $derived(grid.grouping.length);
	const banded = $derived(columns.some((c) => c.band));
	const headRows = $derived(banded ? 2 : 1);
	const head = $derived(HEADER + (banded ? BANDS : 0));
	const totals = $derived(columns.some((c) => c.total));
	const controller = createCellGridController();

	// ── Columns ──────────────────────────────────────────────────────────────
	let room = $state(0);
	const widths = createColumnWidths<T>({
		columns: () => columns,
		room: () => Math.max(0, room - SELECT),
		set: () => grid.widths,
		totals: (column) =>
			[grid.all, ...grid.groups, ...grid.groups.flatMap((g) => g.children)].map((g) =>
				grid.text(g, column)
			)
	});

	// Runs of neighbors with one band. A column moved out of its band shows the name again over it.
	const bandsOf = (list: GridColumn<T>[]) => {
		const out: { name: string; columns: GridColumn<T>[] }[] = [];
		for (const c of list) {
			const last = out.at(-1);
			if (last && last.name === (c.band ?? '')) last.columns.push(c);
			else out.push({ name: c.band ?? '', columns: [c] });
		}
		return out;
	};
	const columnsFor = (ids: string[]) => ids.flatMap((id) => grid.column(id) ?? []);

	// ── Rows ─────────────────────────────────────────────────────────────────
	let active = $state<GridCell | null>(null);
	const virtual = createVirtualRows({
		count: () => lines.length,
		rowHeight: () => row,
		keep: () => active?.row ?? null
	});

	// What is drawn. An entry stays the same object for as long as its row and place do, so a scroll
	// draws the rows that came into view and leaves the others alone.
	type Drawn = { index: number; gap: number; line: GridLine<T> };
	let known: Record<string, Drawn> = {};
	const drawn = $derived.by(() => {
		const out: Drawn[] = [];
		for (const { index, gap } of virtual.items) {
			const line = lines[index];
			if (!line) continue;
			const old = known[line.key];
			const same = old && old.line === line && old.index === index && old.gap === gap;
			out.push(same ? old : { index, gap, line });
		}
		known = Object.fromEntries(out.map((d) => [d.line.key, d]));
		return out;
	});

	// One bar per level for the place you are in, each stuck under the one above it, and pushed
	// away by the next bar of its level.
	const stuck = $derived.by(() => {
		const out: { group: GridGroup<T>; index: number; push: number }[] = [];
		for (let depth = 0; depth < levels; depth++) {
			const y = grid.scrollTop + depth * row;
			const at = grid.bars.findLastIndex((b) => b.index * row <= y && b.group.depth <= depth);
			const bar = grid.bars[at];
			if (!bar || bar.group.depth !== depth || bar.index * row >= y) break;
			const next = grid.bars.slice(at + 1).find((b) => b.group.depth <= depth);
			const push = next ? Math.min(0, next.index * row - y - row) : 0;
			out.push({ ...bar, push });
		}
		return out;
	});

	function scrolled(event: UIEvent & { currentTarget: EventTarget & HTMLDivElement }) {
		onscroll?.(event);
		const { scrollTop } = event.currentTarget;
		grid.scrollTop = scrollTop;
		if (grid.jumped && Math.abs(scrollTop - grid.jumped.top) > 1) grid.jumped = null;
	}

	// Heights that cover lines: the header and the stuck bars at the top, the total at the bottom.
	const covered = $derived({ top: head + levels * row, bottom: totals ? row : 0 });

	/** How far a line is out of sight: less than 0 above, more than 0 below, 0 when all of it shows. */
	function outOfView(index: number) {
		if (!ref) return 0;
		const y = index * row + head - ref.scrollTop;
		// A bar sticks itself, so only the header covers it.
		const above = y - (lines[index]?.kind === 'group' ? head : covered.top);
		const below = y + row + covered.bottom - ref.clientHeight;
		const by = above < 0 ? above : Math.max(0, below);
		// Less than a pixel is rounding, on a screen with a fraction of one.
		return Math.abs(by) < 1 ? 0 : by;
	}

	/** Scrolls only when a line is out of sight, and then no further than it takes. */
	function reveal(index: number) {
		const by = outOfView(index);
		if (ref && by) ref.scrollTop += by;
	}

	/** Scrolls a section to the top and puts the ring on its bar. */
	function jump(key: string) {
		const bar = grid.bars.find((b) => b.group.key === key);
		if (!bar || !ref) return;
		// This scrolls the bar just into view; a jump puts it at the top.
		controller.setActive({ row: bar.index, col: 0 });
		ref.scrollTop = bar.index * row;
		grid.jumped = { key, top: ref.scrollTop };
	}

	/** Closing from a stuck bar keeps that bar where it was. */
	function toggleStuck(bar: { group: GridGroup<T>; index: number }) {
		grid.toggle(bar.group);
		if (ref) ref.scrollTop = (bar.index - bar.group.depth) * row;
	}

	/** Puts the ring on a cell by its line's key: an edit may have sorted or moved it somewhere else. */
	async function follow({ rowId, columnId }: CellRef) {
		await tick();
		let at = lines.findIndex((l) => l.key === rowId);
		// It went into a closed section, so the bar of that one; or out of sight, so what took its place.
		if (at < 0)
			at = lines.findLastIndex(
				(l) => l.kind === 'group' && l.rows.some((r) => grid.idOf(r) === rowId)
			);
		if (at < 0) at = Math.min(active?.row ?? 0, lines.length - 1);
		const col = columns.findIndex((c) => c.id === columnId);
		if (at >= 0) controller.focusCell({ row: at, col: Math.max(col, 0) });
	}
	keepCellFocus({
		rows: () => lines,
		viewport: () => ref,
		cellOf: (el) => {
			const rowId = el.closest<HTMLElement>('[data-key]')?.dataset.key;
			const columnId = el.closest<HTMLElement>('[data-col]')?.dataset.col;
			return rowId && columnId ? { rowId, columnId } : null;
		},
		focus: follow
	});

	/** Adds a row and opens its name, ready to type. */
	async function add(group: GridGroup<T> | null) {
		const id = grid.draft(group);
		if (id === null) return;
		const title = { rowId: id, columnId: columns[0].id };
		await follow(title);
		if (columns[0].editable) editing = { ...title, text: '' };
	}

	$effect(() => {
		grid.table = { jump, add, focus: follow, refocus };
		return () => (grid.table = null);
	});

	// Bars take the keys a tree does, before the grid reads them as moves.
	function lineKeys(event: KeyboardEvent, line: GridLine<T>, index: number) {
		if (event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return;
		// Keys of the cell itself, not of an editor or a button in it.
		const cell = (event.target as Element).matches('[role=gridcell]');
		const title = cell && active?.col === 0;
		const done = () => {
			event.preventDefault();
			event.stopPropagation();
		};
		if (line.kind === 'group' && cell) {
			const open = grid.isOpen(line);
			if (
				event.key === 'Enter' ||
				event.key === ' ' ||
				(title && event.key === 'ArrowRight' && !open) ||
				(title && event.key === 'ArrowLeft' && open)
			) {
				done();
				grid.toggle(line);
				return;
			}
		}
		// Left from the first column goes out to the bar around this line.
		if (title && event.key === 'ArrowLeft') {
			const bar = grid.bars.findLast(
				(b) => b.index < index && (line.kind === 'row' || b.group.depth < line.depth)
			);
			if (!bar) return;
			done();
			controller.focusCell({ row: bar.index, col: 0 });
		}
	}

	// ── The header ───────────────────────────────────────────────────────────
	function headerAction(column: GridColumn<T>, action: HeaderAction, trigger: HTMLElement | null) {
		const { id } = column;
		if (action === 'asc' || action === 'desc') {
			if (isSortable(column)) grid.sort = { columnId: id, direction: action };
		} else if (action === 'clear-sort') grid.sort = null;
		else if (action === 'filter') {
			if (isFilterable(column)) grid.openFilter(id, trigger);
		} else if (action === 'group') grid.grouping = [id, ...grid.grouping.slice(1)];
		else if (action === 'hide') grid.hidden = [...grid.hidden, id];
		else {
			const ids = columns.slice(1).map((c) => c.id);
			grid.reorder(moveBy(ids, id, action === 'left' ? -1 : 1));
		}
	}

	// ── Editing ──────────────────────────────────────────────────────────────
	let editing = $state<(CellRef & { text: string }) | null>(null);
	let picking = $state.raw<(CellRef & { anchor: HTMLElement }) | null>(null);
	const pickingRow = $derived(grid.rowOf(picking?.rowId));
	const pickingColumn = $derived(grid.column(picking?.columnId));

	/** The address of a line's page. A new row has none until it has a name. */
	const hrefOf = (line: GridLine<T>) =>
		(line.kind === 'row' && !grid.isDraft(line.row) && rowHref?.(line.row)) || undefined;
	/** Whether a click on a cell of a row with a page goes there: the title, and what cannot be edited. */
	const links = (column: GridColumn<T>) => column === columns[0] || !column.editable;

	/** Follows the row's link, as a click on the link itself would: a new tab with ⌘ or Ctrl. */
	function openRow(cell: HTMLElement, { metaKey, ctrlKey }: MouseEvent | KeyboardEvent) {
		cell
			.closest('[role=row]')
			?.querySelector('[data-row-link]')
			?.dispatchEvent(
				new MouseEvent('click', { bubbles: true, cancelable: true, metaKey, ctrlKey })
			);
	}

	function startEdit(row: T, column: GridColumn<T>, anchor: HTMLElement, typed?: string) {
		const editor = editorOf(column);
		const at = { rowId: grid.idOf(row), columnId: column.id };
		if (editor === 'switch') grid.edit([{ ...at, value: column.accessor(row) !== true }]);
		else if (editor === 'text') editing = { ...at, text: typed ?? editText(column, row) };
		else if (editor) picking = { ...at, anchor };
	}

	function finishEdit(keep: boolean, refocus = false) {
		if (!editing) return;
		const { text, ...at } = editing;
		editing = null;
		// A new row nobody named goes away again.
		if ((!keep || !text.trim()) && at.columnId === columns[0].id && grid.dropDraft(at.rowId)) {
			if (active && refocus) controller.focusCell({ row: Math.max(0, active.row - 1), col: 0 });
			return;
		}
		const column = grid.column(at.columnId);
		const row = grid.rowOf(at.rowId);
		// A row keeps a name: a blank one is a change of mind.
		const blank = column === columns[0] && !text.trim();
		if (keep && !blank && column && row && text !== editText(column, row)) {
			const value = parseEdit(column, text);
			const name = cellText(columns[0], row) || grid.noun.one;
			// Letters in a number cell are a slip, not a zero.
			if (value === undefined) grid.note = `“${text.trim()}” is not a number, so nothing changed`;
			else grid.edit([{ ...at, value }], `${column.header} of ${name} changed`);
		}
		if (refocus) follow(at);
	}

	function editorKeys(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			event.preventDefault();
			finishEdit(false, true);
		} else if (event.key === 'Tab' && editing) {
			// Along the row, skipping what cannot be edited.
			const { rowId, columnId } = editing;
			const step = event.shiftKey ? -1 : 1;
			let at = columns.findIndex((c) => c.id === columnId) + step;
			while (columns[at] && !columns[at].editable) at += step;
			event.preventDefault();
			finishEdit(true);
			follow({ rowId, columnId: columns[at]?.id ?? columnId });
		}
	}

	function rowKeys(event: KeyboardEvent, line: GridLine<T>, column: GridColumn<T>) {
		if (event.target !== event.currentTarget || line.kind !== 'row') return;
		const { row } = line;
		const cell = event.currentTarget as HTMLElement;
		const plain = !event.ctrlKey && !event.metaKey && !event.altKey;
		const editor = editorOf(column);
		if (event.key === 'Enter' && links(column) && hrefOf(line)) openRow(cell, event);
		else if (event.key === 'Enter' || event.key === 'F2') startEdit(row, column, cell);
		else if (event.key === ' ' && plain && !event.shiftKey) {
			// Space ticks the row, as its checkbox would. On an editable yes/no cell it flips the value.
			if (editor === 'switch') startEdit(row, column, cell);
			else grid.pick([row]);
		} else if (event.key.length === 1 && plain && editor === 'text')
			startEdit(row, column, cell, event.key);
		else if (event.key === 'Backspace' || event.key === 'Delete') {
			// A row keeps a name, and one of the options.
			if (column === columns[0] || (editor !== 'text' && editor !== 'calendar')) return;
			const value = parseEdit(column, '') ?? null;
			grid.edit([{ rowId: line.key, columnId: column.id, value }], `${column.header} cleared`);
		} else return;
		event.preventDefault();
	}

	function cellClick(event: MouseEvent, line: GridLine<T>, column: GridColumn<T>) {
		const cell = event.currentTarget as HTMLElement;
		if (event.shiftKey || fromControl(event, cell)) return;
		if (links(column) && hrefOf(line)) return openRow(cell, event);
		if (event.metaKey || event.ctrlKey) return;
		if (line.kind === 'group') grid.toggle(line);
		else if (line.kind === 'row') {
			// A second click on the cell closes its list.
			if (picking?.anchor === cell) picking = null;
			else startEdit(line.row, column, cell);
		}
	}

	// A block from a spreadsheet lands on the rows below the ring. Bars and cells that cannot be
	// edited are stepped over.
	function pasted(event: ClipboardEvent & { currentTarget: EventTarget & HTMLDivElement }) {
		onpaste?.(event);
		if (event.defaultPrevented || editing || !active || fromControl(event, null)) return;
		const text = event.clipboardData?.getData('text/plain');
		if (!text) return;
		event.preventDefault();
		const rows = lines.slice(active.row).flatMap((l) => (l.kind === 'row' ? [l.row] : []));
		const into = columns.slice(active.col);
		const edits = textToCells(text).flatMap((cells, r) =>
			cells.flatMap((copied, c) => {
				const column = into[c];
				if (!rows[r] || !column?.editable) return [];
				const value = parseEdit(column, copied);
				if (value === undefined) return [];
				// A row keeps a name, and one of the options.
				if (!copied.trim() && (column === columns[0] || column.options)) return [];
				return [{ rowId: grid.idOf(rows[r]), columnId: column.id, value }];
			})
		);
		if (edits.length)
			grid.edit(edits, `Pasted ${edits.length} ${edits.length === 1 ? 'cell' : 'cells'}`);
	}

	// ── Ticking by drag ──────────────────────────────────────────────────────
	const rowIds = $derived(lines.flatMap((l) => (l.kind === 'row' ? [l.key] : [])));
	// Per line, how many rows there are up to and with it.
	const rowsUpTo = $derived.by(() => {
		let n = 0;
		return lines.map((line) => (line.kind === 'row' ? ++n : n));
	});

	const coveredNow = () => ({
		top: covered.top,
		// Also the sideways scrollbar under the total, when there is one.
		bottom: covered.bottom + (ref ? ref.offsetHeight - ref.clientHeight : 0)
	});

	const dragSelect = createDragSelect({
		ids: () => rowIds,
		selection: () => grid.selection,
		// Statements: the value of an assignment to wrapped state warns in development.
		setSelection: (ids) => {
			grid.selection = ids;
		},
		preview: (ids) => {
			grid.dragged = ids;
		},
		viewport: () => ref,
		covered: coveredNow,
		rowAt(y, from) {
			if (!ref) return from;
			const box = ref.getBoundingClientRect();
			const { top, bottom } = coveredNow();
			const inside = Math.min(Math.max(y, box.top + top + 2), box.bottom - bottom - 2);
			const line = Math.floor((inside - box.top - head - 1 + ref.scrollTop) / row);
			const at = Math.min(Math.max(line, 0), lines.length - 1);
			// On a bar: the row before it on the way down, the row after it on the way up.
			const down = rowsUpTo[at] - 1;
			const place = lines[at].kind === 'row' || down >= from ? down : down + 1;
			return Math.min(Math.max(place, 0), rowIds.length - 1);
		}
	});
	$effect(() => dragSelect.destroy);

	// ── The right-click menu ─────────────────────────────────────────────────
	let menuRows = $state.raw<T[]>([]);

	// Runs before the menu's own handler. On a bar and in an editor the browser keeps its menu.
	function aimMenu(event: MouseEvent) {
		const el = event.target as Element;
		const key = el.closest<HTMLElement>('[data-kind=row]')?.dataset.key;
		const row = grid.rowOf(key);
		if (!row || el.closest('input')) return event.stopPropagation();
		// Only the ticked rows you can see: the menu says nothing of the others.
		menuRows = grid.ticked.has(grid.idOf(row)) ? grid.selectedShown : [row];
	}

	/** Back to the ring. Its own row may be gone by then. Never scrolls: with the ring out of view the
	    table itself takes the focus, so the keys of the grid still work. */
	async function refocus() {
		await tick();
		if (!ref) return;
		const at = active && Math.min(active.row, lines.length - 1);
		if (active && at !== null && at >= 0 && !outOfView(at))
			controller.focusCell({ row: at, col: active.col });
		else ref.focus({ preventScroll: true });
	}

	// ── Looks ────────────────────────────────────────────────────────────────
	// Weight marks the section you are inside: an open outer bar is the strongest, a closed one is
	// hardly there, so a page of closed sections reads as a table. Opaque, because the pinned column
	// slides over the rest.
	const barFill = (group: GridGroup<T>) =>
		!grid.isOpen(group) || !group.rows.length
			? 'bg-[color-mix(in_oklab,var(--muted-foreground)_3%,var(--background))] hover:bg-muted group-hover/row:bg-muted'
			: group.depth === 0
				? 'bg-[color-mix(in_oklab,var(--muted-foreground)_15%,var(--background))]'
				: 'bg-[color-mix(in_oklab,var(--muted-foreground)_7%,var(--background))]';
	const fill = (line: GridLine<T>) => (line.kind === 'group' ? barFill(line) : 'bg-background');
	const groupOf = (line: GridLine<T>) =>
		line.kind === 'group' ? line : line.kind === 'subtotal' ? line.group : null;
	const negative = (line: GridLine<T>, column: GridColumn<T>) => {
		if (!column.total) return false;
		const value =
			line.kind === 'row' ? column.accessor(line.row) : groupOf(line)?.totals[column.id];
		return typeof value === 'number' && value < 0;
	};
	const moved = (group: GridGroup<T> | null, column: GridColumn<T>) =>
		!!group && grid.changed.groups.has(group.key) && grid.changed.columns.has(column.id);
	const name = (line: GridLine<T>) => grid.text(line, columns[0]) || `new ${grid.noun.one}`;
</script>

{#snippet figure(line: GridLine<T>, column: GridColumn<T>)}
	{@const lit = moved(groupOf(line), column)}
	<!-- Keyed on the edit, so the highlight runs again for each one that moved this total. -->
	{#key lit ? grid.changed.n : 0}
		<span
			class={cn(
				'-mx-1 ms-auto truncate rounded-sm px-1 tabular-nums',
				negative(line, column) && 'text-destructive'
			)}
			title={grid.text(line, column)}
			data-moved={lit ? '' : undefined}
		>
			{grid.text(line, column)}
		</span>
	{/key}
{/snippet}

{#snippet barTitle(group: GridGroup<T>, onToggle: () => void)}
	{@const open = grid.isOpen(group)}
	<button
		type="button"
		tabindex={-1}
		aria-label="{open ? 'Close' : 'Open'} {group.label}"
		class="-ms-1 grid size-5 shrink-0 place-content-center rounded-sm text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
		onclick={(event) => {
			event.stopPropagation();
			onToggle();
		}}
	>
		<ChevronRightIcon
			class={cn(
				'size-3.5 transition-transform duration-150 ease-out motion-reduce:transition-none',
				open && 'rotate-90'
			)}
		/>
	</button>
	<GroupLabel {group} />
	{#if grid.canAdd && !grid.narrowed}
		<button
			type="button"
			tabindex={-1}
			aria-label="Add {grid.noun.one} to {group.label}"
			title="Add {grid.noun.one}"
			class="ms-auto grid size-5 shrink-0 place-content-center rounded-sm text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
			onclick={(event) => {
				event.stopPropagation();
				add(group);
			}}
		>
			<PlusIcon class="size-3.5" />
		</button>
	{/if}
{/snippet}

{#snippet barCell(group: GridGroup<T>, column: GridColumn<T>)}
	{#if group.rows.length === 0}
		<!-- An empty section has nothing to add up. -->
	{:else if column.total}
		{@render figure(group, column)}
	{:else if !grid.grouping.includes(column.id)}
		<span class="truncate font-normal text-muted-foreground">{grid.text(group, column)}</span>
	{/if}
{/snippet}

{#snippet pick(rows: T[], label: string)}
	{@const picked = grid.picked(rows)}
	<!-- Its own white, so it shows on a bar. -->
	<Checkbox
		class="size-3.5 not-data-[state=checked]:bg-background"
		tabindex={-1}
		checked={picked === true && rows.length > 0}
		indeterminate={picked === 'some'}
		disabled={rows.length === 0}
		onCheckedChange={() => grid.pick(rows)}
		aria-label="Select {label}"
	/>
{/snippet}

{#snippet rowLines(across: GridColumn<T>[])}
	{#each drawn as { index, gap, line } (line.key)}
		{#if gap > 0}<div aria-hidden="true" class="shrink-0" style:height="{gap}px"></div>{/if}
		{@const under = line.kind === 'row' ? [line.row] : (groupOf(line)?.rows ?? [])}
		{@const href = hrefOf(line)}
		<div
			role="row"
			data-kind={line.kind}
			data-key={line.key}
			aria-rowindex={index + 1 + headRows}
			aria-level={levels ? (line.kind === 'row' ? levels : line.depth) + 1 : undefined}
			aria-expanded={line.kind === 'group' ? grid.isOpen(line) : undefined}
			aria-selected={line.kind === 'row' ? grid.ticked.has(line.key) : undefined}
			class="group/row flex shrink-0"
			style:height="{row}px"
			onkeydowncapture={(event) => lineKeys(event, line, index)}
		>
			<div
				role="presentation"
				class={cn(
					'sticky left-0 z-10 grid shrink-0 place-content-center border-b',
					fill(line),
					line.kind !== 'group' &&
						'group-hover/row:bg-(--hover) group-aria-selected/row:bg-(--picked)',
					line.kind !== 'subtotal' && 'cursor-pointer'
				)}
				style:width="{SELECT}px"
				onpointerdown={(event) =>
					line.kind === 'row' && dragSelect.pointerdown(event, rowsUpTo[index] - 1)}
				onclick={(event) => {
					// The whole cell ticks, not only the small box.
					if (!fromControl(event, event.currentTarget) && line.kind !== 'subtotal')
						grid.pick(under);
				}}
			>
				{#if line.kind !== 'subtotal'}{@render pick(under, name(line))}{/if}
			</div>
			{#each across as column, c (column.id)}
				{@const edit =
					line.kind === 'row' && editing?.rowId === line.key && editing.columnId === column.id
						? editing
						: null}
				{@const editor = line.kind === 'row' ? editorOf(column) : null}
				{@const popup = editor === 'list' || editor === 'calendar'}
				{@const link = href !== undefined && links(column)}
				<CellGridCell
					id="{line.key}|{column.id}"
					row={index}
					col={c}
					data-col={column.id}
					aria-colindex={c + 2}
					aria-readonly={line.kind === 'row' && !editor ? true : undefined}
					aria-haspopup={popup ? (editor === 'list' ? 'listbox' : 'dialog') : undefined}
					aria-expanded={popup
						? picking?.rowId === line.key && picking.columnId === column.id
						: undefined}
					data-editing={edit ? '' : undefined}
					style="width: {widths.of(column)}px{c === 0
						? `; left: ${SELECT}px; padding-left: ${8 + (line.kind === 'group' ? line.depth * 18 : 0)}px`
						: ''}"
					class={cn(
						'group/cell relative flex shrink-0 items-center gap-1.5 border-b px-2 whitespace-nowrap outline-none data-editing:z-20',
						fill(line),
						c === 0 && 'sticky z-10',
						line.kind === 'group'
							? 'cursor-pointer font-medium'
							: 'border-r group-hover/row:bg-(--hover) group-aria-selected/row:bg-(--picked) last:border-r-0',
						line.kind === 'subtotal' && 'font-medium text-muted-foreground',
						// The cursor says what a click does: go there or pick, type, or nothing.
						line.kind !== 'group' &&
							(link || (editor && editor !== 'text')
								? 'cursor-pointer'
								: editor
									? 'cursor-text'
									: 'cursor-default'),
						'data-selected:bg-[color-mix(in_oklab,var(--primary)_12%,var(--background))]!',
						'focus-visible:ring-1 focus-visible:ring-primary focus-visible:ring-inset data-active:ring-1 data-active:ring-primary data-active:ring-inset',
						line.kind === 'row' && negative(line, column) && 'text-destructive'
					)}
					onkeydown={(event: KeyboardEvent) => rowKeys(event, line, column)}
					onclick={(event: MouseEvent) => cellClick(event, line, column)}
				>
					{#if line.kind === 'row'}
						{#if grid.changed.rows.has(line.key)}
							<span data-moved class="pointer-events-none absolute inset-0"></span>
						{/if}
						{#if c === 0 && href}
							<!-- The cell is the tab stop; Enter on it follows the link. -->
							<!-- eslint-disable svelte/no-navigation-without-resolve -- the caller resolves it -->
							<a
								{href}
								tabindex={-1}
								draggable="false"
								data-row-link
								class="flex min-w-0 items-center gap-1.5 font-medium underline-offset-4 group-hover/cell:underline"
							>
								<Cell {column} row={line.row} />
							</a>
							<!-- eslint-enable svelte/no-navigation-without-resolve -->
						{:else}
							<Cell {column} row={line.row} />
						{/if}
						{#if edit}
							<CellEditor
								{column}
								bind:value={edit.text}
								aria-label="{column.header} for {name(line)}"
								onSubmit={() => finishEdit(true, true)}
								onkeydown={editorKeys}
								onblur={() => finishEdit(true)}
							/>
						{:else if editor && link}
							<!-- The cell goes to the row's page, so here the pencil is the way to edit. -->
							<button
								type="button"
								tabindex={-1}
								aria-label="Edit {column.header.toLowerCase()}"
								title="Edit {column.header.toLowerCase()}"
								class="absolute top-1/2 right-1 grid size-5.5 -translate-y-1/2 cursor-pointer place-content-center rounded-sm border bg-background text-muted-foreground opacity-0 group-hover/cell:opacity-100 hover:text-foreground pointer-coarse:opacity-100"
								onclick={({ currentTarget }) => {
									const cell = currentTarget.closest<HTMLElement>('[role=gridcell]');
									if (cell) startEdit(line.row, column, cell);
								}}
							>
								<PencilIcon class="size-3" />
							</button>
						{:else if editor}
							<!-- What a click does, on hover: a list, or typing. The whole cell takes the click. -->
							<span
								class={cn(
									'pointer-events-none absolute top-1/2 grid size-5.5 -translate-y-1/2 place-content-center rounded-sm border bg-background text-muted-foreground opacity-0 group-hover/cell:opacity-100',
									isNumeric(column) ? 'left-1' : 'right-1'
								)}
								aria-hidden="true"
							>
								{#if editor === 'text'}<PencilIcon class="size-3" />
								{:else}<ChevronDownIcon class="size-3" />{/if}
							</span>
						{/if}
					{:else if line.kind === 'group'}
						{#if c === 0}{@render barTitle(line, () => grid.toggle(line))}
						{:else}{@render barCell(line, column)}{/if}
					{:else if c === 0}
						<span class="truncate">{line.group.label} subtotal</span>
					{:else if column.total}
						{@render figure(line, column)}
					{/if}
				</CellGridCell>
			{/each}
		</div>
	{/each}
{/snippet}

{#snippet headInner(column: GridColumn<T>, grabbed: boolean)}
	{@const at = columns.indexOf(column)}
	<ColumnHeader
		{column}
		pinned={at === 0}
		first={at === 1}
		last={at === columns.length - 1}
		sort={grid.sort}
		filtered={grid.filters.some((f) => f.columnId === column.id && isLive(f))}
		groups={grid.groupable.includes(column) && !grid.grouping.includes(column.id)}
		{grabbed}
		instructionsId="{uid}-move"
		onAction={(action, trigger) => headerAction(column, action, trigger)}
	/>
	<ColumnResizer
		width={widths.of(column)}
		min={minWidthOf(column)}
		label={column.header}
		onResize={(px) => {
			grid.widths = { ...grid.widths, [column.id]: widths.kept(column, px) };
		}}
		onReset={() => {
			grid.widths = Object.fromEntries(
				Object.entries(grid.widths).filter(([id]) => id !== column.id)
			);
		}}
	/>
{/snippet}

{#snippet columnHead(column: GridColumn<T>, grabbed: string | null)}
	{@const dir = grid.sort?.columnId === column.id ? grid.sort.direction : null}
	{@const ariaSort = dir ? (dir === 'asc' ? 'ascending' : 'descending') : undefined}
	{#if column === columns[0]}
		<div
			role="columnheader"
			data-th={column.id}
			aria-sort={ariaSort}
			class="group/head sticky z-10 flex shrink-0 border-r border-b bg-background"
			style="width: {widths.of(column)}px; left: {SELECT}px"
		>
			{@render headInner(column, false)}
		</div>
	{:else}
		<CellGridColumn
			value={column.id}
			data-th={column.id}
			aria-sort={ariaSort}
			style="width: {widths.of(column)}px"
			class={cn(
				// Isolated, so its grip and resizer stay under the pinned header when it scrolls below.
				'group/head relative isolate flex shrink-0 border-r border-b bg-background last:border-r-0',
				'data-dragging:*:opacity-45 data-grabbed:bg-muted',
				'data-drag-preview:rounded-sm data-drag-preview:border data-drag-preview:border-primary data-drag-preview:shadow-md'
			)}
		>
			{@render headInner(column, grabbed === column.id)}
		</CellGridColumn>
	{/if}
{/snippet}

{#snippet header(ids: string[], grabbed: string | null)}
	{@const moving = columnsFor(ids)}
	<!-- Header: plain, so the section bars are the first thing with weight. -->
	<div role="rowgroup" class="sticky top-0 z-30 bg-background text-muted-foreground">
		{#if banded}
			<div role="row" class="flex text-xs" style:height="{BANDS}px">
				<div
					role="presentation"
					class="sticky left-0 z-10 shrink-0 border-r bg-background"
					style:width="{SELECT + widths.of(columns[0])}px"
				></div>
				{#each bandsOf(moving) as band (band.columns[0].id)}
					<div
						role="columnheader"
						aria-colspan={band.columns.length}
						class={cn(
							'flex shrink-0 items-center justify-center truncate',
							band.name && 'border-r border-b font-medium text-foreground last:border-r-0'
						)}
						style:width="{band.columns.reduce((sum, c) => sum + widths.of(c), 0)}px"
					>
						{band.name}
					</div>
				{/each}
			</div>
		{/if}
		<div role="row" class="flex" style:height="{HEADER}px">
			<div
				role="columnheader"
				class="sticky left-0 z-10 grid shrink-0 place-content-center border-b bg-background"
				style:width="{SELECT}px"
			>
				{@render pick(grid.filtered, 'all')}
			</div>
			{@render columnHead(columns[0], null)}
			{#each moving as column (column.id)}{@render columnHead(column, grabbed)}{/each}
		</div>
	</div>
{/snippet}

<div
	bind:this={ref}
	bind:clientWidth={room}
	{@attach virtual.connect}
	data-slot="data-grid-table"
	data-loading={grid.loading || undefined}
	tabindex="-1"
	class={cn(
		// No scroll anchoring: the spacer above the lines changes as you scroll, and the browser would
		// add its height to the position again.
		'[--hover:color-mix(in_oklab,var(--foreground)_3%,var(--background))] [--picked:color-mix(in_oklab,var(--primary)_4%,var(--background))]',
		// The rows of the last fetch stay while the next one runs, dimmed once the wait is noticeable
		// (300ms, so a fast fetch flashes nothing), and back at once when it answers.
		'data-loading:opacity-60 data-loading:transition-opacity data-loading:delay-300 motion-reduce:transition-none',
		'relative isolate max-h-[80svh] min-h-0 flex-1 [scrollbar-width:thin] overflow-auto rounded-md border text-[13px] outline-none [overflow-anchor:none] data-drag-selecting:cursor-ns-resize data-drag-selecting:select-none data-drag-selecting:[&_*]:cursor-ns-resize',
		className
	)}
	style:scroll-padding="{covered.top - 2}px 0 {row - 2}px {SELECT + widths.of(columns[0])}px"
	{...restProps}
	onscroll={scrolled}
	onpaste={pasted}
>
	<p id="{uid}-move" class="sr-only">
		Press Space to pick up the column, the arrow keys to move it, and Space again to drop it.
	</p>
	<!-- Nothing to draw while the columns are still to come. -->
	{#if columns.length}
		<!-- The longest figure of each column, measured here for its width. -->
		<div
			class="invisible absolute h-0 overflow-hidden font-semibold tabular-nums"
			aria-hidden="true"
		>
			{#each widths.longest as { id, text } (id)}
				<span class="absolute whitespace-nowrap" bind:offsetWidth={widths.measured[id]}>
					{text}
				</span>
			{/each}
		</div>
		<CellGrid
			rows={lines.length}
			pinned={1}
			pageSize={10}
			order={columns.slice(1).map((c) => c.id)}
			onOrderChange={(ids) => grid.reorder(ids)}
			label={(id: string) => grid.column(id)?.header}
			onBoundsChange={(next: CellBounds | null) => (grid.bounds = next)}
			cellText={(cell: GridCell) => grid.text(lines[cell.row], columns[cell.col])}
			reveal={(cell: GridCell) => reveal(cell.row)}
			onActiveChange={(cell: GridCell | null) => (active = cell)}
			{controller}
			tree={levels > 0}
			aria-label={ariaLabel}
			aria-rowcount={lines.length + headRows + (totals ? 1 : 0)}
			aria-colcount={columns.length + 1}
			style="width: {SELECT + widths.total}px"
			class="flex min-h-full min-w-full flex-col"
		>
			{#snippet children(state)}
				<!-- While a column is dragged, its cells go with it. -->
				{@const across = [columns[0], ...columnsFor(state.order)]}
				{@render header(state.order, state.grabbed)}
				<!-- The sections you are in, while their own bars are scrolled away. A copy for the eye:
		     the real bars keep the keyboard and the screen reader. -->
				<div class="sticky z-20 h-0" style:top="{head}px" aria-hidden="true">
					{#each stuck as bar (bar.group.depth)}
						{@const group = bar.group}
						<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
						<div
							class="absolute inset-x-0 flex cursor-pointer font-medium"
							style="top: {group.depth * row}px; height: {row}px; z-index: {levels -
								group.depth}; transform: translateY({bar.push}px)"
							onclick={(event) => fromControl(event, null) || toggleStuck(bar)}
						>
							<div
								class={cn(
									'sticky left-0 z-10 grid shrink-0 place-content-center border-b',
									barFill(group)
								)}
								style:width="{SELECT}px"
							>
								{@render pick(group.rows, group.label)}
							</div>
							{#each across as column, c (column.id)}
								<div
									class={cn(
										'flex shrink-0 items-center gap-1.5 border-b px-2 whitespace-nowrap',
										barFill(group),
										c === 0 && 'sticky z-10'
									)}
									style="width: {widths.of(column)}px{c === 0
										? `; left: ${SELECT}px; padding-left: ${8 + group.depth * 18}px`
										: ''}"
								>
									{#if c === 0}{@render barTitle(group, () => toggleStuck(bar))}
									{:else}{@render barCell(group, column)}{/if}
								</div>
							{/each}
						</div>
					{/each}
				</div>

				<!-- Lines -->
				<!-- While a fetch runs, no rows yet does not mean there are none. -->
				{#if lines.length === 0 && !grid.loading}
					<div role="row">
						<div role="gridcell" class="sticky left-0 w-fit px-4 py-10">
							{#if empty}{@render empty()}
							{:else if grid.narrowed}
								<p class="font-medium">No {grid.noun.many} match</p>
								<p class="text-muted-foreground">Change the search or the filters to see some.</p>
								<Button
									variant="outline"
									size="sm"
									class="mt-3"
									onclick={() => grid.clearFilters()}
								>
									Clear both
								</Button>
							{:else}
								<p class="font-medium">No {grid.noun.many} yet</p>
							{/if}
						</div>
					</div>
				{/if}
				{#if rowMenu}
					<ContextMenu.Root
						onOpenChangeComplete={(open) => {
							if (!open) menuRows = [];
						}}
					>
						<ContextMenu.Trigger>
							<div
								role="presentation"
								class="contents"
								oncontextmenucapture={aimMenu}
								onkeydowncapture={(event) => menuKey(event, '[data-kind=row]')}
							>
								{@render rowLines(across)}
							</div>
						</ContextMenu.Trigger>
						<ContextMenu.Content
							class="min-w-48"
							onCloseAutoFocus={(event) => {
								event.preventDefault();
								refocus();
							}}
						>
							{#if menuRows.length}{@render rowMenu(menuRows)}{/if}
						</ContextMenu.Content>
					</ContextMenu.Root>
				{:else}
					{@render rowLines(across)}
				{/if}
				{#if virtual.bottom > 0}
					<div aria-hidden="true" class="shrink-0" style:height="{virtual.bottom}px"></div>
				{/if}

				{#if totals}
					<!-- Every row that shows, added up. Held at the bottom even when the rows end above it. -->
					<div
						role="row"
						aria-rowindex={lines.length + 1 + headRows}
						class="sticky bottom-0 z-30 mt-auto flex shrink-0 bg-background font-semibold"
						style:height="{row}px"
					>
						<div
							role="gridcell"
							class="sticky left-0 z-10 flex shrink-0 items-center gap-1.5 border-t border-r bg-background px-2"
							style="width: {SELECT + widths.of(columns[0])}px; padding-left: {SELECT + 8}px"
						>
							Total
							<span class="font-normal text-muted-foreground tabular-nums">
								{grid.matching.toLocaleString('en-US')}
							</span>
						</div>
						{#each across.slice(1) as column (column.id)}
							<div
								role="gridcell"
								class="flex shrink-0 items-center border-t border-r px-2 last:border-r-0"
								style:width="{widths.of(column)}px"
							>
								{#if column.total}{@render figure(grid.all, column)}{/if}
							</div>
						{/each}
					</div>
				{/if}
			{/snippet}
		</CellGrid>
	{/if}
</div>

<CellPicker
	open={picking}
	column={pickingColumn}
	value={pickingColumn && pickingRow ? pickingColumn.accessor(pickingRow) : null}
	onPick={(value) => {
		const at = picking;
		const column = pickingColumn;
		picking = null;
		if (!at || !column) return;
		const { rowId, columnId } = at;
		grid.edit(
			[{ rowId, columnId, value }],
			`${column.header} set to ${optionLabel(column, value)}`
		);
	}}
	onClose={() => (picking = null)}
	onReturn={follow}
/>

<style>
	/* A total an edit just moved, and a row that changed section: a tint that fades. Color only, so
	   it stays for people who ask for less motion. */
	[data-moved] {
		animation: moved 900ms ease-out;
	}
	@keyframes moved {
		from {
			background-color: color-mix(in oklch, var(--color-amber-500) 35%, transparent);
		}
	}
</style>
