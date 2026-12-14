/* eslint-disable svelte/prefer-svelte-reactivity -- the Maps and Sets here are built and read in one pass */
import type { CellBounds } from '@ui-sdk/core';
import { createContext, untrack } from 'svelte';
import type { Density } from './data-grid.js';
import {
	cellText,
	filterRows,
	formatNumber,
	isLive,
	searchRows,
	sortRows,
	toCsv,
	totalOf,
	viewMatches
} from './logic.js';
import type {
	CellValue,
	ColumnFilter,
	FilterOperator,
	GridColumn,
	GridView,
	SortState
} from './types.js';

/** A section: the rows that hold one value, or the ones inside another section that do. */
export type GridGroup<T> = {
	kind: 'group';
	/** Its whole path, so two sections with one name under different ones stay apart. */
	key: string;
	depth: number;
	/** Null for the group of every row. */
	column: GridColumn<T> | null;
	value: string;
	label: string;
	rows: T[];
	totals: Record<string, number | null>;
	children: GridGroup<T>[];
	/** The value of each column that this section and the ones around it stand for. */
	within: Record<string, string>;
};

/** One line of the table. */
export type GridLine<T> =
	| GridGroup<T>
	| { kind: 'row'; key: string; depth: number; row: T }
	| { kind: 'subtotal'; key: string; depth: number; group: GridGroup<T> };

export type CellEdit = { rowId: string; columnId: string; value: CellValue };

/** One step, for saving it elsewhere. Undo and redo send the step that takes the rows there. */
export type GridChange<T> = {
	reason: 'edit' | 'add' | 'remove' | 'undo' | 'redo';
	/** In a few words, as the toolbar shows it. */
	note: string;
	/** The cells that were set. A column's `write` may have changed more of the row. */
	edits: CellEdit[];
	/** The rows those edits made, whole. */
	changed: T[];
	added: T[];
	removed: T[];
};

/** The block of cells that is selected, and its sum when every one is a figure that adds up. */
export type CellBlock = { cells: number; sum?: string; average?: string };

/** What the Table does for the parts around it. */
export type TableHandle<T> = {
	/** Scrolls a section to the top. */
	jump: (key: string) => void;
	/** Adds a row and opens its first cell. */
	add: (group: GridGroup<T> | null) => void;
	/** Puts the focus on a cell, by its row. */
	focus: (rowId: string, columnId: string) => void;
	/** Gives the focus back to the cell that had it last, for a control that goes away when used. */
	refocus: () => void;
};

type Patch<T> = { before: T | null; after: T | null; at: number; edits: CellEdit[] };
type Step<T> = { note: string; reason: 'edit' | 'add' | 'remove'; patches: Patch<T>[] };

/** The props of Root, read and written through accessors so they stay reactive. */
export type GridSource<T> = {
	rows: T[];
	readonly columns: GridColumn<T>[];
	readonly getRowId: (row: T) => string;
	query: string;
	grouping: string[];
	sort: SortState;
	sortGroups: boolean;
	filters: ColumnFilter[];
	hidden: string[];
	order: string[] | undefined;
	widths: Record<string, number>;
	density: Density;
	subtotals: boolean;
	selection: string[];
	readonly defaultLevel: number | undefined;
	readonly keepEmpty: boolean;
	readonly noun: { one: string; many: string };
	readonly removable: boolean;
	readonly createRow: ((within: Record<string, string>) => T) | undefined;
	readonly onChange: ((change: GridChange<T>) => boolean | void) | undefined;
};

const NONE: ReadonlySet<string> = new Set();

/** What the parts inside `DataGrid.Root` share. Also passed to its `children`, for parts of your own. */
export class DataGridState<T> {
	readonly #source: GridSource<T>;

	constructor(source: GridSource<T>) {
		this.#source = source;
	}

	// ── What you pass, and what the parts change ─────────────────────────────
	get rows() {
		return this.#source.rows;
	}
	get columns() {
		return this.#source.columns;
	}
	get noun() {
		return this.#source.noun;
	}
	idOf = (row: T) => this.#source.getRowId(row);
	/** "1 store", "12 stores". */
	count = (n: number) => `${n.toLocaleString('en-US')} ${n === 1 ? this.noun.one : this.noun.many}`;

	get query() {
		return this.#source.query;
	}
	set query(query) {
		this.#source.query = query;
	}
	get filters() {
		return this.#source.filters;
	}
	set filters(filters) {
		this.#source.filters = filters;
	}
	get hidden() {
		return this.#source.hidden;
	}
	set hidden(hidden) {
		this.#source.hidden = hidden;
	}
	get widths() {
		return this.#source.widths;
	}
	set widths(widths) {
		this.#source.widths = widths;
	}
	get density() {
		return this.#source.density;
	}
	set density(density) {
		this.#source.density = density;
	}
	get subtotals() {
		return this.#source.subtotals;
	}
	set subtotals(on) {
		this.#source.subtotals = on;
	}
	get sortGroups() {
		return this.#source.sortGroups;
	}
	set sortGroups(on) {
		this.#source.sortGroups = on;
	}
	get sort() {
		return this.#source.sort;
	}
	set sort(sort) {
		this.#first = null;
		this.#source.sort = sort;
	}
	/** Ids of the columns the rows are sectioned by, outermost first. */
	get grouping() {
		return this.#source.grouping;
	}
	set grouping(ids) {
		this.#source.grouping = ids;
	}

	// ── Columns ──────────────────────────────────────────────────────────────
	/** Every column in display order. The first is fixed; one that `order` leaves out comes last. */
	readonly arranged = $derived.by(() => {
		const [title, ...rest] = this.columns;
		const order = this.#source.order ?? [];
		const place = (c: GridColumn<T>) => {
			const at = order.indexOf(c.id);
			return at < 0 ? order.length : at;
		};
		return [title, ...rest.toSorted((a, b) => place(a) - place(b))];
	});

	/**
	 * The columns that show. A section's bar already says what it is by, so that column stays only
	 * when it can be edited: changing it moves the row.
	 */
	readonly shown = $derived.by(() =>
		this.arranged.filter(
			(c, i) =>
				i === 0 || (!this.hidden.includes(c.id) && (c.editable || !this.grouping.includes(c.id)))
		)
	);

	/** A new order for the columns that show. Hidden ones keep their place. */
	reorder(ids: string[]) {
		const queue = [...ids];
		this.#source.order = this.arranged
			.slice(1)
			.map((c) => (ids.includes(c.id) ? (queue.shift() ?? c.id) : c.id));
	}

	/** For `DisplayMenu`: the columns it lists, and the ids of those that show. */
	get choices() {
		return this.arranged.slice(1).map((c) => ({ id: c.id, label: c.header }));
	}
	get visible() {
		return this.arranged.filter((c) => !this.hidden.includes(c.id)).map((c) => c.id);
	}
	set visible(ids: string[]) {
		this.hidden = this.arranged.slice(1).flatMap((c) => (ids.includes(c.id) ? [] : [c.id]));
	}

	get groupable() {
		return this.columns.filter((c) => c.groupable);
	}

	// ── Rows ─────────────────────────────────────────────────────────────────
	// A row just added, held first until the next sort, so it does not jump while you fill it in.
	#first = $state<string | null>(null);

	readonly narrowed = $derived.by(
		() => this.query.trim() !== '' || this.filters.some((f) => isLive(f))
	);
	readonly searched = $derived.by(() => searchRows(this.rows, this.columns, this.query));
	/** The rows the search and the filters let through. */
	readonly filtered = $derived.by(() => filterRows(this.searched, this.columns, this.filters));
	readonly sorted = $derived.by(() => {
		const rows = sortRows(this.filtered, this.columns, this.sort);
		const first = this.#first === null ? undefined : rows.find((r) => this.idOf(r) === this.#first);
		return first ? [first, ...rows.filter((r) => r !== first)] : rows;
	});

	/** Every row that shows, as one group: the last line of the table. */
	readonly all = $derived.by(() => this.#group('all', 0, null, '', '', this.sorted, {}));
	readonly groups = $derived.by(() => this.#split(this.sorted, 0, '', {}));

	#group(
		key: string,
		depth: number,
		column: GridColumn<T> | null,
		value: string,
		label: string,
		rows: T[],
		within: Record<string, string>
	): GridGroup<T> {
		const totals = Object.fromEntries(
			this.columns.flatMap((c) => (c.total ? [[c.id, totalOf(c, rows)]] : []))
		);
		return { kind: 'group', key, depth, column, value, label, rows, totals, children: [], within };
	}

	#split(rows: T[], depth: number, path: string, around: Record<string, string>): GridGroup<T>[] {
		const column = this.columns.find((c) => c.id === this.grouping[depth]);
		if (!column) return [];
		const buckets = new Map<string, T[]>();
		// With options there is a section for each, so there is always somewhere to move a row to.
		if (this.#source.keepEmpty && depth === 0 && !this.narrowed)
			for (const option of column.options ?? []) buckets.set(option.value, []);
		for (const row of rows) {
			const value = String(column.accessor(row) ?? '');
			const bucket = buckets.get(value);
			if (bucket) bucket.push(row);
			else buckets.set(value, [row]);
		}
		const groups = [...buckets].map(([value, members]) => {
			const key = `${path}${column.id}:${value}`;
			const label = members.length
				? cellText(column, members[0]) || 'None'
				: (column.options?.find((o) => o.value === value)?.label ?? value);
			const within = { ...around, [column.id]: value };
			const group = this.#group(key, depth, column, value, label, members, within);
			group.children = this.#split(members, depth + 1, `${key}/`, within);
			return group;
		});
		return this.#orderGroups(groups, column);
	}

	// By the sorted figure when asked to; else by the order of the options of a tag, or by name.
	#orderGroups(groups: GridGroup<T>[], column: GridColumn<T>) {
		const by =
			this.sortGroups && this.sort && this.columns.find((c) => c.id === this.sort?.columnId);
		if (by && by.total) {
			const sign = this.sort?.direction === 'desc' ? -1 : 1;
			return groups.sort((a, b) => sign * ((a.totals[by.id] ?? 0) - (b.totals[by.id] ?? 0)));
		}
		const place = (g: GridGroup<T>) => {
			const at = column.type === 'tag' ? column.options?.findIndex((o) => o.value === g.value) : 0;
			return at === undefined || at < 0 ? Infinity : at;
		};
		return groups.sort(
			(a, b) => (place(a) === place(b) ? 0 : place(a) - place(b)) || a.label.localeCompare(b.label)
		);
	}

	/** The keys of the sections a row sits in, outermost first. */
	#pathOf(row: T) {
		let path = '';
		return this.grouping.map((id) => {
			const column = this.columns.find((c) => c.id === id);
			const key = `${path}${id}:${String(column?.accessor(row) ?? '')}`;
			path = `${key}/`;
			return key;
		});
	}

	// ── Opening and closing ──────────────────────────────────────────────────
	// Kept with the grouping it was for, so another grouping starts from its own default.
	#opened = $state.raw<{ for: string; depth: number; toggled: Record<string, boolean> } | null>(
		null
	);
	readonly #view = $derived.by(() => this.grouping.join('/'));
	readonly #open = $derived.by(() =>
		this.#opened?.for === this.#view
			? this.#opened
			: {
					for: this.#view,
					depth: (this.#source.defaultLevel ?? this.grouping.length + 1) - 1,
					toggled: {}
				}
	);

	// A search has to show every match, so it opens every section.
	isOpen = (group: GridGroup<T>) =>
		this.query.trim() !== '' ||
		((this.#open.toggled as Record<string, boolean>)[group.key] ?? group.depth < this.#open.depth);

	toggle = (group: GridGroup<T>, open = !this.isOpen(group)) => {
		if (this.query.trim()) return;
		this.#opened = { ...this.#open, toggled: { ...this.#open.toggled, [group.key]: open } };
	};

	/** 1 shows the outermost sections only. 0 when some were opened or closed by hand. */
	get level() {
		if (this.query.trim()) return this.grouping.length + 1;
		return Object.keys(this.#open.toggled).length ? 0 : this.#open.depth + 1;
	}
	set level(level: number) {
		this.#opened = { for: this.#view, depth: level - 1, toggled: {} };
	}

	/** The props of `DepthMenu`. */
	get depth() {
		return {
			levelCount: this.grouping.length + 1,
			level: this.level,
			onLevelChange: (level: number) => (this.level = level),
			disabled: this.query.trim() !== ''
		};
	}

	// ── Lines ────────────────────────────────────────────────────────────────
	/** Every line of the table in order: sections, the rows of the open ones, and subtotals. */
	readonly lines = $derived.by(() => {
		const out: GridLine<T>[] = [];
		const add = (rows: T[], depth: number) => {
			for (const row of rows) out.push({ kind: 'row', key: this.idOf(row), depth, row });
		};
		const walk = (groups: GridGroup<T>[]) => {
			for (const group of groups) {
				out.push(group);
				if (!this.isOpen(group)) continue;
				if (group.children.length) walk(group.children);
				else add(group.rows, group.depth + 1);
				if (this.subtotals && group.rows.length)
					out.push({ kind: 'subtotal', key: `${group.key}#`, depth: group.depth, group });
			}
		};
		if (this.grouping.length) walk(this.groups);
		else add(this.sorted, 0);
		return out;
	});

	/** The section lines and their place. */
	readonly bars = $derived.by(() =>
		this.lines.flatMap((line, index) => (line.kind === 'group' ? [{ group: line, index }] : []))
	);

	/** What a cell says, for the screen, for copy and for its tooltip. */
	text(line: GridLine<T> | undefined, column: GridColumn<T> | undefined): string {
		if (!line || !column) return '';
		if (line.kind === 'row') return cellText(column, line.row);
		const group = line.kind === 'group' ? line : line.group;
		if (column === this.columns[0])
			return line.kind === 'group' ? group.label : `${group.label} subtotal`;
		const total = group.totals[column.id];
		if (total !== null && total !== undefined) return formatNumber(column, total);
		return line.kind === 'group' ? (column.summary?.(group.rows) ?? '') : '';
	}

	// ── Changing rows ────────────────────────────────────────────────────────
	#past = $state.raw<Step<T>[]>([]);
	#future = $state.raw<Step<T>[]>([]);
	// A new row nobody has named yet. It is on screen, but not a change until it has a name.
	#draft = $state<string | null>(null);

	/** What just happened, in a few words. */
	note = $state('');

	/** What the last step touched, for a moment, so the totals it moved can say so. */
	changed = $state.raw<{
		n: number;
		/** Rows that went to another section. */
		rows: ReadonlySet<string>;
		groups: ReadonlySet<string>;
		columns: ReadonlySet<string>;
	}>({ n: 0, rows: NONE, groups: NONE, columns: NONE });

	get canAdd() {
		return !!this.#source.createRow;
	}
	get canRemove() {
		return this.#source.removable;
	}
	get canUndo() {
		return this.#past.length > 0;
	}
	get canRedo() {
		return this.#future.length > 0;
	}

	#write(row: T, { columnId, value }: CellEdit): T {
		const column = this.columns.find((c) => c.id === columnId);
		return column?.write?.(row, value) ?? { ...row, [columnId]: value };
	}

	/** Sets cells, as one step to undo. */
	edit(
		edits: CellEdit[],
		note = `Changed ${edits.length === 1 ? '1 cell' : `${edits.length} cells`}`
	) {
		const patches = new Map<string, Patch<T>>();
		const wanted = new Set(edits.map((e) => e.rowId));
		this.rows.forEach((row, at) => {
			const id = this.idOf(row);
			if (wanted.has(id)) patches.set(id, { before: row, after: row, at, edits: [] });
		});
		for (const edit of edits) {
			const patch = patches.get(edit.rowId);
			if (!patch?.after) continue;
			patch.after = this.#write(patch.after, edit);
			patch.edits.push(edit);
		}
		// Naming a new row is what adds it.
		const draft = this.#draft === null ? undefined : patches.get(this.#draft);
		if (draft?.after && patches.size === 1) {
			const name = cellText(this.columns[0], draft.after);
			if (!name) return this.#put([draft]);
			this.#draft = null;
			this.#put([draft]);
			const step = { note: `Added ${name}`, reason: 'add' as const };
			const add = { ...step, patches: [{ ...draft, before: null, edits: [] }] };
			// Refused: it goes away again.
			if (!this.#take(add, true))
				this.#source.rows = this.rows.filter((r) => this.idOf(r) !== edits[0].rowId);
			return;
		}
		if (patches.size) this.#take({ note, reason: 'edit', patches: [...patches.values()] });
	}

	/** The columns `setAll` is for: editable, from a list. */
	get settable() {
		return this.columns.filter((c) => c.editable && c.options?.length);
	}

	/** Sets one column of several rows, such as the status of the ticked ones. */
	setAll(ids: string[], columnId: string, value: CellValue, label = String(value ?? 'empty')) {
		this.edit(
			ids.map((rowId) => ({ rowId, columnId, value })),
			`${this.count(ids.length)} set to ${label}`
		);
	}

	/** Puts rows in, after the one with the id `after`, or first. */
	insert(rows: T[], after?: string, note = `Added ${this.count(rows.length)}`) {
		const at = after === undefined ? 0 : this.rows.findIndex((r) => this.idOf(r) === after) + 1;
		const patches = rows.map((row, i) => ({ before: null, after: row, at: at + i, edits: [] }));
		this.#take({ note, reason: 'add', patches });
	}

	remove(ids: string[]) {
		const gone = new Set(ids);
		const patches = this.rows.flatMap((row, at) =>
			gone.has(this.idOf(row)) ? [{ before: row, after: null, at, edits: [] }] : []
		);
		this.#take({ note: `Removed ${this.count(patches.length)}`, reason: 'remove', patches });
		this.selection = this.selection.filter((id) => !gone.has(id));
	}

	undo() {
		const step = this.#past.at(-1);
		if (!step) return;
		if (!this.#send(this.#reverse(step), 'undo', `Undid: ${step.note}`)) return;
		this.#past = this.#past.slice(0, -1);
		this.#future = [...this.#future, step];
	}

	redo() {
		const step = this.#future.at(-1);
		if (!step) return;
		if (!this.#send(step, 'redo', step.note)) return;
		this.#future = this.#future.slice(0, -1);
		this.#past = [...this.#past, step];
	}

	/** A new row in a section, with the section's values filled in. It counts once it has a name. */
	draft(group: GridGroup<T> | null) {
		const row = this.#source.createRow?.(group?.within ?? {});
		if (!row) return null;
		const id = this.idOf(row);
		this.#first = id;
		// Open every section it sits in, which may be more than the one you added it to.
		const toggled = { ...this.#open.toggled } as Record<string, boolean>;
		this.#pathOf(row).forEach((key, depth) => {
			if (!(toggled[key] ?? depth < this.#open.depth)) toggled[key] = true;
		});
		this.#opened = { ...this.#open, toggled };
		// A title that cannot be typed is there already, so the row counts at once.
		if (!this.columns[0].editable) this.insert([row]);
		else {
			this.#draft = id;
			this.#source.rows = [row, ...this.rows];
		}
		return id;
	}

	/** Takes back a new row that was never named. */
	dropDraft(id: string) {
		if (this.#draft !== id) return false;
		this.#draft = null;
		this.#first = null;
		this.#source.rows = this.rows.filter((r) => this.idOf(r) !== id);
		return true;
	}

	#take(step: Step<T>, placed = false) {
		if (!step.patches.length || !this.#send(step, step.reason, step.note, placed)) return false;
		this.#past = [...this.#past, step];
		this.#future = [];
		return true;
	}

	#reverse(step: Step<T>): Step<T> {
		const patches = step.patches.map((p) => ({
			before: p.after,
			after: p.before,
			at: p.at,
			edits: p.edits.map((e): CellEdit => {
				const column = this.columns.find((c) => c.id === e.columnId);
				return { ...e, value: column && p.before ? column.accessor(p.before) : null };
			})
		}));
		return { ...step, patches };
	}

	/** Asks, then writes. False when the change was refused. */
	#send(step: Step<T>, reason: GridChange<T>['reason'], note: string, placed = false) {
		const { patches } = step;
		const ok = this.#source.onChange?.({
			reason,
			note,
			edits: patches.flatMap((p) => p.edits),
			changed: patches.flatMap((p) => (p.before && p.after ? [p.after] : [])),
			added: patches.flatMap((p) => (!p.before && p.after ? [p.after] : [])),
			removed: patches.flatMap((p) => (p.before && !p.after ? [p.before] : []))
		});
		if (ok === false) return false;
		if (!placed) this.#put(patches);
		this.note = note;
		this.#mark(patches);
		return true;
	}

	#put(patches: Patch<T>[]) {
		const edited = new Map<string, Patch<T>>();
		const gone = new Set<string>();
		const added: Patch<T>[] = [];
		for (const p of patches) {
			if (!p.before) added.push(p);
			else if (p.after) edited.set(this.idOf(p.before), p);
			else gone.add(this.idOf(p.before));
		}
		const rows = this.rows.flatMap((row) => {
			const id = this.idOf(row);
			if (gone.has(id)) return [];
			const p = edited.get(id);
			if (!p) return [row];
			// The row may have changed since, from a save or another person: then only the cells move.
			if (row === p.before && p.after) return [p.after];
			return [p.edits.reduce((r, e) => this.#write(r, e), row)];
		});
		for (const p of added.toSorted((a, b) => a.at - b.at))
			if (p.after) rows.splice(Math.min(p.at, rows.length), 0, p.after);
		this.#source.rows = rows;
	}

	#mark(patches: Patch<T>[]) {
		const groups = new Set<string>();
		const columns = new Set<string>();
		const moved = new Set<string>();
		for (const { before, after } of patches) {
			const from = before ? this.#pathOf(before) : [];
			const to = after ? this.#pathOf(after) : [];
			if (before && after) {
				// Moving a row changes the section it left and the one it joined, every total of both,
				// and nothing around them.
				const left = from.filter((k) => !to.includes(k));
				const joined = to.filter((k) => !from.includes(k));
				if (joined.length) moved.add(this.idOf(after));
				for (const k of joined.length ? [...left, ...joined] : ['all', ...from]) groups.add(k);
				for (const c of this.columns)
					if (c.total && (joined.length || c.accessor(before) !== c.accessor(after)))
						columns.add(c.id);
			} else {
				for (const k of ['all', ...from, ...to]) groups.add(k);
				for (const c of this.columns) if (c.total) columns.add(c.id);
			}
		}
		const n = this.changed.n + 1;
		this.changed = { n, rows: moved, groups, columns };
		// Over once seen: a total scrolled into view later has not just moved.
		setTimeout(() => {
			if (this.changed.n === n) this.changed = { n, rows: NONE, groups: NONE, columns: NONE };
		}, 900);
	}

	// ── Ticked rows ──────────────────────────────────────────────────────────
	/** The ticks while a drag runs. `selection` gets them once, on release. */
	dragged = $state.raw<string[] | null>(null);
	readonly ticked = $derived.by(
		(): ReadonlySet<string> => new Set(this.dragged ?? this.#source.selection)
	);

	get selection() {
		return this.#source.selection;
	}
	set selection(ids) {
		this.#source.selection = ids;
	}
	get selectedRows() {
		return this.rows.filter((r) => this.ticked.has(this.idOf(r)));
	}
	/** Ticked rows the search or the filters hide. They stay ticked. */
	readonly selectedHidden = $derived.by(
		() => this.ticked.size - this.filtered.filter((r) => this.ticked.has(this.idOf(r))).length
	);

	picked(rows: T[]): boolean | 'some' {
		let n = 0;
		for (const row of rows) if (this.ticked.has(this.idOf(row))) n++;
		return n === 0 ? false : n === rows.length || 'some';
	}

	pick(rows: T[], on = this.picked(rows) !== true) {
		const ids = new Set(rows.map(this.idOf));
		const rest = this.selection.filter((id) => !ids.has(id));
		this.selection = on ? [...rest, ...ids] : rest;
	}

	// ── The filter popup ─────────────────────────────────────────────────────
	filtering = $state.raw<{
		columnId: string;
		filterId?: string;
		initial?: { operator: FilterOperator; value: string };
		/** What it opens under. */
		anchor: Element | null;
		/** What gets the focus back. */
		opener: HTMLElement | null;
		opened: number;
	} | null>(null);

	openFilter(
		columnId: string,
		opener: HTMLElement | null,
		filterId?: string,
		start?: { operator: FilterOperator; value: string }
	) {
		const saved = this.filters.find((f) =>
			filterId ? f.id === filterId : f.columnId === columnId
		);
		this.filtering = {
			columnId,
			filterId: saved?.id,
			initial: start ?? (saved?.columnId === columnId ? saved : undefined),
			anchor: opener?.closest('[data-th]') ?? opener,
			opener,
			opened: Date.now()
		};
	}

	/** Keeps one filter per column. One with no value takes the column's filter away. */
	applyFilter(operator: FilterOperator, value: string) {
		if (!this.filtering) return;
		const { columnId, filterId } = this.filtering;
		this.filtering = null;
		const rest = this.filters.filter((f) => f.id !== filterId && f.columnId !== columnId);
		this.filters = isLive({ operator, value })
			? [...rest, { id: filterId ?? `f-${columnId}`, columnId, operator, value }]
			: rest;
	}

	/** Takes the search and every filter away. */
	showAll() {
		this.query = '';
		this.filters = [];
	}

	// ── Views ────────────────────────────────────────────────────────────────
	/** How the grid is set up now, to keep under a name. */
	get setup(): Omit<GridView, 'id' | 'name'> {
		const { grouping, level, sort, sortGroups, filters, hidden } = this;
		const order = this.arranged.slice(1).map((c) => c.id);
		return { grouping, level: level || undefined, sort, sortGroups, filters, hidden, order };
	}

	show(view: GridView) {
		this.query = '';
		this.grouping = view.grouping ?? [];
		this.#opened = view.level
			? { for: (view.grouping ?? []).join('/'), depth: view.level - 1, toggled: {} }
			: null;
		this.sort = view.sort ?? null;
		this.sortGroups = view.sortGroups ?? false;
		this.filters = view.filters ?? [];
		this.hidden = view.hidden ?? [];
		this.#source.order = view.order;
		if (view.density) this.density = view.density;
	}

	/** Whether the grid still shows what a view says. Opening and closing sections does not count. */
	matches(view: GridView) {
		const natural = this.columns.slice(1).map((c) => c.id);
		const now = { ...this.setup, density: this.density };
		return viewMatches(
			{ ...view, order: view.order ?? natural },
			{
				...now,
				sort: this.sort,
				filters: this.filters,
				hidden: this.hidden,
				order: now.order ?? natural
			}
		);
	}

	// ── The table on screen ──────────────────────────────────────────────────
	/** Set by the Table while it is there. */
	table = $state.raw<TableHandle<T> | null>(null);
	scrollTop = $state(0);
	get rowHeight() {
		return this.density === 'compact' ? 28 : 32;
	}

	// A short last section cannot scroll to the top, so a jump holds its name until the next scroll.
	jumped = $state.raw<{ key: string; top: number } | null>(null);
	/** Key of the outermost section at the top of the view. */
	readonly here = $derived.by(
		() =>
			this.jumped?.key ??
			this.bars.findLast(
				(b) => b.group.depth === 0 && b.index * this.rowHeight <= this.scrollTop + 1
			)?.group.key ??
			null
	);

	bounds = $state.raw<CellBounds | null>(null);
	readonly block = $derived.by((): CellBlock | null => {
		if (!this.bounds) return null;
		const { top, bottom, left, right } = this.bounds;
		const rows = this.lines
			.slice(top, bottom + 1)
			.flatMap((l) => (l.kind === 'row' ? [l.row] : []));
		const across = this.shown.slice(left, right + 1);
		// Section bars are left out, or their rows would count twice.
		const cells = rows.length * across.length;
		if (cells < 2) return null;
		// Rates do not add up.
		if (!across.every((c) => c.total === 'sum')) return { cells };
		const sum = across.reduce((n, c) => n + (totalOf(c, rows) ?? 0), 0);
		return {
			cells,
			sum: formatNumber(across[0], sum),
			average: formatNumber(across[0], sum / cells)
		};
	});

	// ── Export ───────────────────────────────────────────────────────────────
	/** The rows that match as CSV, in the order on screen, closed sections included. */
	csv() {
		const inOrder = (groups: GridGroup<T>[]): T[] =>
			groups.flatMap((g) => (g.children.length ? inOrder(g.children) : g.rows));
		return toCsv(this.grouping.length ? inOrder(this.groups) : this.sorted, this.arranged);
	}
}

// The class is generic and a context is not: each part gets the type of its own rows back.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const [get, set] = createContext<DataGridState<any>>();

export const setDataGrid = <T>(grid: DataGridState<T>) =>
	untrack(() => set(grid)) as DataGridState<T>;

/** The grid around a part of your own. */
export const useDataGrid = <T>() => get() as DataGridState<T>;
