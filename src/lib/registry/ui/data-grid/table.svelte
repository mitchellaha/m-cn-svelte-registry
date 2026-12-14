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
		/** Shown instead of the rows when there are none. */
		empty?: Snippet;
	};
</script>

<script lang="ts" generics="T">
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import type { CellBounds, GridCell } from '@ui-sdk/core';
	import { tick } from 'svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import * as ContextMenu from '#lib/components/ui/context-menu/index.js';
	import { cn } from '#lib/utils.js';
	import { CellGrid, CellGridCell, CellGridColumn, createCellGridController } from './cell-grid.js';
	import CellPicker from './cell-picker.svelte';
	import Cell from './cell.svelte';
	import ColumnHeader, { type HeaderAction } from './column-header.svelte';
	import ColumnResizer from './column-resizer.svelte';
	import { createDragSelect } from './drag-select.js';
	import GroupLabel from './group-label.svelte';
	import { keepCellFocus } from './keep-focus.svelte.js';
	import {
		caretKeys,
		columnWidth,
		editText,
		fromControl,
		inputAttrs,
		inputKind,
		isLive,
		isNumeric,
		minWidthOf,
		parseEdit
	} from './logic.js';
	import { useDataGrid, type GridGroup, type GridLine } from './state.svelte.js';
	import type { GridColumn } from './types.js';
	import { createVirtualRows } from './virtual-rows.svelte.js';

	let {
		ref = $bindable(null),
		class: className,
		'aria-label': ariaLabel,
		rowMenu,
		empty,
		onscroll,
		onpaste,
		...restProps
	}: TableProps<T> = $props();

	const grid = useDataGrid<T>();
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
	const head = $derived(HEADER + (banded ? BANDS : 0));
	const totals = $derived(columns.some((c) => c.total));
	const controller = createCellGridController();

	// ── Columns ──────────────────────────────────────────────────────────────
	let room = $state(0);
	// A figure with its end cut off reads as a smaller one, so a column is never narrower than its
	// largest total. A width you drag wins, and then the whole figure is in its tooltip.
	const longest = $derived.by(() => {
		const groups = [grid.all, ...grid.groups, ...grid.groups.flatMap((g) => g.children)];
		return columns.flatMap((column) => {
			if (!column.total) return [];
			const texts = groups.map((g) => grid.text(g, column));
			return [{ id: column.id, text: texts.reduce((a, b) => (b.length > a.length ? b : a)) }];
		});
	});
	// Measured in the page. Until then, from the number of characters.
	const measured: Record<string, number> = $state({});
	const needed = $derived(
		Object.fromEntries(longest.map(({ id, text }) => [id, measured[id] || text.length * 8]))
	);
	// On a phone the first column gives way, so a figure shows beside it.
	const baseWidth = (c: GridColumn<T>) =>
		grid.widths[c.id] ??
		(c === columns[0] && room
			? Math.min(columnWidth(c), Math.max(148, Math.round(room * 0.42)))
			: Math.max(columnWidth(c), Math.ceil((needed[c.id] ?? 0) + 20)));
	const base = $derived(columns.reduce((sum, c) => sum + baseWidth(c), 0));
	// Spare width is shared out, so the columns fill the panel.
	const stretch = $derived(Math.max(1, (room - SELECT) / base));
	// Whole pixels; the last column takes what rounding leaves.
	const widths = $derived.by(() => {
		const out = columns.map((c) => Math.floor(baseWidth(c) * stretch));
		const left = room - SELECT - out.reduce((sum, w) => sum + w, 0);
		if (left > 0) out[out.length - 1] += left;
		return Object.fromEntries(columns.map((c, i) => [c.id, out[i]]));
	});
	const widthOf = (c: GridColumn<T>) => widths[c.id];
	const width = $derived(SELECT + columns.reduce((sum, c) => sum + widthOf(c), 0));

	// Runs of neighbours with one band. A column moved out of its band shows the name again over it.
	const bandsOf = (list: GridColumn<T>[]) => {
		const out: { name: string; columns: GridColumn<T>[] }[] = [];
		for (const c of list) {
			const last = out.at(-1);
			if (last && last.name === (c.band ?? '')) last.columns.push(c);
			else out.push({ name: c.band ?? '', columns: [c] });
		}
		return out;
	};
	const columnsFor = (ids: string[]) => ids.flatMap((id) => columns.find((c) => c.id === id) ?? []);

	// ── Rows ─────────────────────────────────────────────────────────────────
	let active = $state<GridCell | null>(null);
	const virtual = createVirtualRows({
		count: () => lines.length,
		rowHeight: () => row,
		keep: () => active?.row ?? null
	});

	// The line travels with its place, so a row that is going away still knows what it was.
	const drawn = $derived(
		virtual.items.flatMap((item) => {
			const line = lines[item.index];
			return line ? [{ item, line }] : [];
		})
	);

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

	let jumping = false;

	/** Scrolls only when a line is out of sight, and then no further than it takes: clear of the
	    header and the stuck bars above, and of the total below. */
	function reveal(index: number) {
		if (!ref) return;
		const y = index * row;
		const above = y - (lines[index]?.kind === 'group' ? 0 : levels * row);
		const below = y + row * (totals ? 2 : 1) + head - ref.clientHeight;
		if (ref.scrollTop > above) ref.scrollTop = above;
		else if (ref.scrollTop < below) ref.scrollTop = below;
	}

	/** Scrolls a section to the top and puts the ring on its bar. */
	function jump(key: string) {
		const bar = grid.bars.find((b) => b.group.key === key);
		if (!bar || !ref) return;
		// The grid would scroll the bar just into view; a jump puts it at the top.
		jumping = true;
		controller.setActive({ row: bar.index, col: 0 });
		jumping = false;
		ref.scrollTop = bar.index * row;
		grid.jumped = { key, top: ref.scrollTop };
	}

	/** Closing from a stuck bar keeps that bar where it was. */
	function toggleStuck(bar: { group: GridGroup<T>; index: number }) {
		grid.toggle(bar.group);
		if (ref) ref.scrollTop = (bar.index - bar.group.depth) * row;
	}

	/** Puts the ring on a line by its key: an edit may have sorted or moved it somewhere else. */
	async function follow(key: string, columnId: string) {
		await tick();
		let at = lines.findIndex((l) => l.key === key);
		// It went into a closed section, so the bar of that one; or out of sight, so what took its place.
		if (at < 0)
			at = lines.findLastIndex(
				(l) => l.kind === 'group' && l.rows.some((r) => grid.idOf(r) === key)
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
		focus: ({ rowId, columnId }) => follow(rowId, columnId)
	});

	/** Adds a row and opens its name, ready to type. */
	async function add(group: GridGroup<T> | null) {
		const id = grid.draft(group);
		if (id === null) return;
		await follow(id, columns[0].id);
		if (columns[0].editable) editing = { rowId: id, columnId: columns[0].id, text: '' };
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
		if (action === 'asc' || action === 'desc') grid.sort = { columnId: id, direction: action };
		else if (action === 'clear-sort') grid.sort = null;
		else if (action === 'filter') grid.openFilter(id, trigger);
		else if (action === 'group') grid.grouping = [id, ...grid.grouping.slice(1)];
		else if (action === 'hide') grid.hidden = [...grid.hidden, id];
		else {
			const ids = columns.slice(1).map((c) => c.id);
			const at = ids.indexOf(id);
			const to = at + (action === 'left' ? -1 : 1);
			if (!ids[to]) return;
			[ids[at], ids[to]] = [ids[to], ids[at]];
			grid.reorder(ids);
		}
	}

	// ── Editing ──────────────────────────────────────────────────────────────
	let editing = $state<{ rowId: string; columnId: string; text: string } | null>(null);
	let picking = $state.raw<{ rowId: string; columnId: string; anchor: HTMLElement } | null>(null);
	let returnTo: { rowId: string; columnId: string } | null = null;
	const pickingRow = $derived(
		picking ? grid.rows.find((r) => grid.idOf(r) === picking?.rowId) : undefined
	);
	const pickingColumn = $derived(columns.find((c) => c.id === picking?.columnId));

	/** Whether a click opens a list or a calendar, or switches it, instead of an input. */
	const picks = (column: GridColumn<T>) =>
		!!column.options || column.type === 'date' || column.type === 'boolean';

	function startEdit(row: T, column: GridColumn<T>, cell: HTMLElement, typed?: string) {
		if (!column.editable) return;
		const at = { rowId: grid.idOf(row), columnId: column.id };
		if (column.type === 'boolean') grid.edit([{ ...at, value: column.accessor(row) !== true }]);
		else if (picks(column)) {
			returnTo = at;
			picking = { ...at, anchor: cell };
		} else editing = { ...at, text: typed ?? editText(column, row) };
	}

	function finishEdit(keep: boolean, refocus = false) {
		const edit = editing;
		if (!edit) return;
		editing = null;
		const text = edit.text.trim();
		// A new row nobody named goes away again.
		if ((!keep || !text) && edit.columnId === columns[0].id && grid.dropDraft(edit.rowId)) {
			if (active && refocus) controller.focusCell({ row: Math.max(0, active.row - 1), col: 0 });
			return;
		}
		const column = columns.find((c) => c.id === edit.columnId);
		const row = grid.rows.find((r) => grid.idOf(r) === edit.rowId);
		if (keep && column && row && edit.text !== editText(column, row)) {
			const { rowId, columnId } = edit;
			const value = parseEdit(column, edit.text);
			// Letters in a number cell are a slip, not a zero.
			if (value === null && text) grid.note = `“${text}” is not a number, so nothing changed`;
			else {
				const of = grid.text({ kind: 'row', key: rowId, depth: 0, row }, columns[0]);
				grid.edit(
					[{ rowId, columnId, value }],
					`${column.header} of ${of || grid.noun.one} changed`
				);
			}
		}
		if (refocus) follow(edit.rowId, edit.columnId);
	}

	function editorKeys(event: KeyboardEvent) {
		event.stopPropagation();
		if (caretKeys(event)) return;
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
			follow(rowId, columns[at]?.id ?? columnId);
		}
	}

	function rowKeys(event: KeyboardEvent, row: T, column: GridColumn<T>) {
		if (event.target !== event.currentTarget) return;
		const cell = event.currentTarget as HTMLElement;
		const plain = !event.ctrlKey && !event.metaKey && !event.altKey;
		if (event.key === 'Enter' || event.key === 'F2') {
			event.preventDefault();
			startEdit(row, column, cell);
		} else if (event.key === ' ' && plain && !event.shiftKey) {
			event.preventDefault();
			grid.pick([row]);
		} else if (event.key.length === 1 && plain && column.editable && !picks(column)) {
			event.preventDefault();
			startEdit(row, column, cell, event.key);
		} else if ((event.key === 'Backspace' || event.key === 'Delete') && column.editable) {
			if (column.options || column.type === 'boolean' || column === columns[0]) return;
			event.preventDefault();
			grid.edit(
				[{ rowId: grid.idOf(row), columnId: column.id, value: parseEdit(column, '') }],
				`${column.header} cleared`
			);
		}
	}

	function cellClick(event: MouseEvent, line: GridLine<T>, column: GridColumn<T>) {
		if (event.shiftKey || event.metaKey || event.ctrlKey) return;
		const cell = event.currentTarget as HTMLElement;
		if (fromControl(event, cell)) return;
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
		const text = event.clipboardData?.getData('text/plain').replace(/\r?\n$/, '');
		if (!text) return;
		event.preventDefault();
		const rows = lines.slice(active.row).flatMap((l) => (l.kind === 'row' ? [l.row] : []));
		const into = columns.slice(active.col);
		const edits = text.split(/\r?\n/).flatMap((copied, r) =>
			copied.split('\t').flatMap((raw, c) => {
				const column = into[c];
				if (!rows[r] || !column?.editable || column.type === 'boolean') return [];
				const option = column.options?.find((o) =>
					[o.value, o.label].some((v) => v?.toLowerCase() === raw.trim().toLowerCase())
				);
				if (column.options && !option) return [];
				const value = option ? option.value : parseEdit(column, raw);
				return value === null ? [] : [{ rowId: grid.idOf(rows[r]), columnId: column.id, value }];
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

	const covered = () => ({
		top: head + levels * row,
		// The total, and the sideways scrollbar under it when there is one.
		bottom: (totals ? row : 0) + (ref ? ref.offsetHeight - ref.clientHeight : 0)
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
		covered,
		rowAt(y, from) {
			if (!ref) return from;
			const box = ref.getBoundingClientRect();
			const { top, bottom } = covered();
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
		const row = grid.rows.find((r) => grid.idOf(r) === key);
		if (!row || el.closest('input')) return event.stopPropagation();
		menuRows = grid.ticked.has(grid.idOf(row)) ? grid.selectedRows : [row];
	}

	function menuKey(event: KeyboardEvent) {
		if (!((event.shiftKey && event.key === 'F10') || event.key === 'ContextMenu')) return;
		const el = event.target as HTMLElement;
		if (!el.closest('[data-kind=row]') || el.closest('input')) return;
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

	/** Back to the ring. Its own row may be gone by then. Never scrolls: with the ring out of view the
	    table itself takes the focus, so the keys of the grid still work. */
	async function refocus() {
		await tick();
		if (!ref) return;
		const at = active && Math.min(active.row, lines.length - 1);
		const y = (at ?? -1) * row - ref.scrollTop;
		if (active && at !== null && at >= 0 && y >= 0 && y + head + row <= ref.clientHeight)
			controller.focusCell({ row: at, col: active.col });
		else ref.focus({ preventScroll: true });
	}

	function focusEditor(input: HTMLInputElement) {
		// The cell is in view already; Chrome would center it for being a pixel over the edge.
		input.focus({ preventScroll: true });
		input.setSelectionRange(input.value.length, input.value.length);
	}

	// ── Looks ────────────────────────────────────────────────────────────────
	const mix = (token: string, share: number) =>
		`color-mix(in oklab, var(--${token}) ${share}%, var(--background))`;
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
	{#each drawn as { item, line }, i (line.key)}
		{@const before = drawn[i - 1]?.item}
		{@const gap = item.start - (before ? before.start + before.size : 0)}
		{#if gap > 0}<div aria-hidden="true" class="shrink-0" style:height="{gap}px"></div>{/if}
		{@const under = line.kind === 'row' ? [line.row] : (groupOf(line)?.rows ?? [])}
		<div
			role="row"
			data-kind={line.kind}
			data-key={line.key}
			aria-rowindex={item.index + 2 + (banded ? 1 : 0)}
			aria-level={levels ? (line.kind === 'row' ? levels : line.depth) + 1 : undefined}
			aria-expanded={line.kind === 'group' ? grid.isOpen(line) : undefined}
			aria-selected={line.kind === 'row' ? grid.ticked.has(line.key) : undefined}
			class="group/row flex shrink-0"
			style="height: {row}px; --picked: {mix('primary', 4)}; --hover: {mix('foreground', 3)}"
			onkeydowncapture={(event) => lineKeys(event, line, item.index)}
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
					line.kind === 'row' && dragSelect.pointerdown(event, rowsUpTo[item.index] - 1)}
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
				{@const editable = line.kind === 'row' && column.editable}
				<CellGridCell
					id="{line.key}|{column.id}"
					row={item.index}
					col={c}
					data-col={column.id}
					aria-colindex={c + 2}
					aria-readonly={line.kind === 'row' && !editable ? true : undefined}
					aria-haspopup={editable && picks(column) && column.type !== 'boolean'
						? column.options
							? 'listbox'
							: 'dialog'
						: undefined}
					aria-expanded={editable && picks(column) && column.type !== 'boolean'
						? picking?.rowId === line.key && picking.columnId === column.id
						: undefined}
					data-editing={edit ? '' : undefined}
					style="width: {widthOf(column)}px{c === 0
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
						// The cursor says what a click does: pick from a list, type, or nothing.
						line.kind !== 'group' &&
							(!editable ? 'cursor-default' : picks(column) ? 'cursor-pointer' : 'cursor-text'),
						'data-selected:bg-[color-mix(in_oklab,var(--primary)_12%,var(--background))]!',
						'focus-visible:ring-1 focus-visible:ring-primary focus-visible:ring-inset data-active:ring-1 data-active:ring-primary data-active:ring-inset',
						line.kind === 'row' && negative(line, column) && 'text-destructive'
					)}
					onkeydown={(event: KeyboardEvent) =>
						line.kind === 'row' && rowKeys(event, line.row, column)}
					onclick={(event: MouseEvent) => cellClick(event, line, column)}
				>
					{#if line.kind === 'row'}
						{#if grid.changed.rows.has(line.key)}
							<span data-moved class="pointer-events-none absolute inset-0"></span>
						{/if}
						<Cell {column} row={line.row} />
						{#if edit}
							<form
								class="absolute -top-px -left-px z-20 flex h-[calc(100%+2px)] w-max min-w-[calc(100%+2px)] cursor-text items-center rounded-sm border border-primary bg-background px-2 text-foreground"
								onsubmit={(event) => {
									event.preventDefault();
									finishEdit(true, true);
								}}
							>
								<input
									bind:value={edit.text}
									{@attach focusEditor}
									{...inputAttrs(inputKind(column))}
									placeholder={column.placeholder}
									aria-label="{column.header} for {name(line)}"
									class={cn(
										'h-full w-full min-w-20 bg-transparent outline-none',
										isNumeric(column) && 'text-right tabular-nums'
									)}
									onkeydown={editorKeys}
									onblur={() => finishEdit(true)}
								/>
							</form>
						{:else if editable}
							<!-- What a click does, on hover: a list, or typing. The whole cell takes the click. -->
							<span
								class={cn(
									'pointer-events-none absolute top-1/2 grid size-5.5 -translate-y-1/2 place-content-center rounded-sm border bg-background text-muted-foreground opacity-0 group-hover/cell:opacity-100',
									isNumeric(column) ? 'left-1' : 'right-1'
								)}
								aria-hidden="true"
							>
								{#if picks(column)}<ChevronDownIcon class="size-3" />{:else}<PencilIcon
										class="size-3"
									/>{/if}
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
		groups={column.groupable && !grid.grouping.includes(column.id)}
		{grabbed}
		instructionsId="{uid}-move"
		onAction={(action, trigger) => headerAction(column, action, trigger)}
	/>
	<ColumnResizer
		width={widthOf(column)}
		min={minWidthOf(column)}
		label={column.header}
		onResize={(px) => {
			grid.widths = { ...grid.widths, [column.id]: px / stretch };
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
			style="width: {widthOf(column)}px; left: {SELECT}px"
		>
			{@render headInner(column, false)}
		</div>
	{:else}
		<CellGridColumn
			value={column.id}
			data-th={column.id}
			aria-sort={ariaSort}
			style="width: {widthOf(column)}px"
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
					style:width="{SELECT + widthOf(columns[0])}px"
				></div>
				{#each bandsOf(moving) as band (band.columns[0].id)}
					<div
						role="columnheader"
						aria-colspan={band.columns.length}
						class={cn(
							'flex shrink-0 items-center justify-center truncate',
							band.name && 'border-r border-b font-medium text-foreground last:border-r-0'
						)}
						style:width="{band.columns.reduce((sum, c) => sum + widthOf(c), 0)}px"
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
	tabindex="-1"
	class={cn(
		// No scroll anchoring: the spacer above the lines changes as you scroll, and the browser would
		// add its height to the position again.
		'relative isolate max-h-[80svh] min-h-0 flex-1 [scrollbar-width:thin] overflow-auto rounded-md border text-[13px] outline-none [overflow-anchor:none] data-drag-selecting:cursor-ns-resize data-drag-selecting:select-none data-drag-selecting:[&_*]:cursor-ns-resize',
		className
	)}
	style:scroll-padding="{head + levels * row - 2}px 0 {row - 2}px {SELECT + widthOf(columns[0])}px"
	{...restProps}
	onscroll={scrolled}
	onpaste={pasted}
>
	<p id="{uid}-move" class="sr-only">
		Press Space to pick up the column, the arrow keys to move it, and Space again to drop it.
	</p>
	<!-- The longest figure of each column, measured here for its width. -->
	<div class="invisible absolute h-0 overflow-hidden font-semibold tabular-nums" aria-hidden="true">
		{#each longest as { id, text } (id)}
			<span class="absolute whitespace-nowrap" bind:offsetWidth={measured[id]}>{text}</span>
		{/each}
	</div>
	<CellGrid
		rows={lines.length}
		pinned={1}
		pageSize={10}
		order={columns.slice(1).map((c) => c.id)}
		onOrderChange={(ids) => grid.reorder(ids)}
		label={(id: string) => columns.find((c) => c.id === id)?.header}
		onBoundsChange={(next: CellBounds | null) => (grid.bounds = next)}
		cellText={(cell: GridCell) => grid.text(lines[cell.row], columns[cell.col])}
		reveal={(cell: GridCell) => jumping || reveal(cell.row)}
		onActiveChange={(cell: GridCell | null) => (active = cell)}
		{controller}
		tree={levels > 0}
		aria-label={ariaLabel}
		aria-rowcount={lines.length + 1 + (banded ? 1 : 0) + (totals ? 1 : 0)}
		aria-colcount={columns.length + 1}
		style="width: {width}px"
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
					<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
					<div
						class="absolute inset-x-0 flex cursor-pointer font-medium"
						style="top: {bar.group.depth * row}px; height: {row}px; z-index: {levels -
							bar.group.depth}; transform: translateY({bar.push}px)"
						onclick={(event) => fromControl(event, null) || toggleStuck(bar)}
					>
						<div
							class={cn(
								'sticky left-0 z-10 grid shrink-0 place-content-center border-b',
								barFill(bar.group)
							)}
							style:width="{SELECT}px"
						>
							{@render pick(bar.group.rows, bar.group.label)}
						</div>
						{#each across as column, c (column.id)}
							<div
								class={cn(
									'flex shrink-0 items-center gap-1.5 border-b px-2 whitespace-nowrap',
									barFill(bar.group),
									c === 0 && 'sticky z-10'
								)}
								style="width: {widthOf(column)}px{c === 0
									? `; left: ${SELECT}px; padding-left: ${8 + bar.group.depth * 18}px`
									: ''}"
							>
								{#if c === 0}{@render barTitle(bar.group, () => toggleStuck(bar))}
								{:else}{@render barCell(bar.group, column)}{/if}
							</div>
						{/each}
					</div>
				{/each}
			</div>

			<!-- Lines -->
			{#if lines.length === 0}
				<div role="row">
					<div role="gridcell" class="sticky left-0 w-fit px-4 py-10">
						{#if empty}{@render empty()}
						{:else if grid.narrowed}
							<p class="font-medium">No {grid.noun.many} match</p>
							<p class="text-muted-foreground">Change the search or the filters to see some.</p>
							<Button variant="outline" size="sm" class="mt-3" onclick={() => grid.showAll()}>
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
							onkeydowncapture={menuKey}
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
					aria-rowindex={lines.length + 2 + (banded ? 1 : 0)}
					class="sticky bottom-0 z-30 mt-auto flex shrink-0 bg-background font-semibold"
					style:height="{row}px"
				>
					<div
						role="gridcell"
						class="sticky left-0 z-10 flex shrink-0 items-center gap-1.5 border-t border-r bg-background px-2"
						style="width: {SELECT + widthOf(columns[0])}px; padding-left: {SELECT + 8}px"
					>
						Total
						<span class="font-normal text-muted-foreground tabular-nums">
							{grid.filtered.length}
						</span>
					</div>
					{#each across.slice(1) as column (column.id)}
						<div
							role="gridcell"
							class="flex shrink-0 items-center border-t border-r px-2 last:border-r-0"
							style:width="{widthOf(column)}px"
						>
							{#if column.total}{@render figure(grid.all, column)}{/if}
						</div>
					{/each}
				</div>
			{/if}
		{/snippet}
	</CellGrid>
</div>

<CellPicker
	anchor={picking?.anchor ?? null}
	column={pickingColumn}
	value={pickingColumn && pickingRow ? pickingColumn.accessor(pickingRow) : null}
	onPick={(value) => {
		const at = picking;
		const column = pickingColumn;
		picking = null;
		if (!at || !column) return;
		const label = column.options?.find((o) => o.value === value)?.label ?? value;
		grid.edit(
			[{ rowId: at.rowId, columnId: at.columnId, value }],
			`${column.header} set to ${label}`
		);
	}}
	onClose={() => (picking = null)}
	onReturn={() => returnTo && follow(returnTo.rowId, returnTo.columnId)}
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
