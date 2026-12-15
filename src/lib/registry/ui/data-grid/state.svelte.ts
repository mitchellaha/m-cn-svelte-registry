/* eslint-disable svelte/prefer-svelte-reactivity -- the Maps and Sets here are built and read in one pass */
import type { CellBounds } from '@ui-sdk/core';
import { createContext, untrack } from 'svelte';
import { ROW_HEIGHT, type Density } from './data-grid.js';
import {
	cellText,
	facetsFrom,
	facetsOf,
	figuresOf,
	filterRows,
	formatNumber,
	fullOrder,
	isEmpty,
	isLive,
	isNumeric,
	openedFilter,
	optionLabel,
	reorderShown,
	sortRows,
	toCsv,
	totalOf,
	viewMatches,
	type Facet,
	type OpenFilter
} from './logic.js';
import type {
	CellValue,
	CellRef,
	ColumnFilter,
	FacetOption,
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

type RowLine<T> = { kind: 'row'; key: string; row: T };

/** One line of the table. */
export type GridLine<T> =
	GridGroup<T> | RowLine<T> | { kind: 'subtotal'; key: string; depth: number; group: GridGroup<T> };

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
export type CellBlock = { cells: number; figures?: { sum: string; average: string } };

/** What the Table does for the parts around it. */
export type TableHandle<T> = {
	jump: (key: string) => void;
	add: (group: GridGroup<T> | null) => void;
	focus: (cell: CellRef) => void;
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
	readonly manual: boolean;
	readonly rowCount: number | undefined;
	readonly loading: boolean;
	readonly totals: Record<string, number | null> | undefined;
	readonly facets: Record<string, FacetOption[]> | undefined;
};

/** Which sections are open: to a depth, but for the ones opened or closed by hand. `for` is the grouping it was for, so another one starts from its own default. */
type Opened = { for: string; depth: number; toggled: Record<string, boolean> };

const NONE: ReadonlySet<string> = new Set();

/** What the parts inside `DataGrid.Root` share. Parts of your own get `DataGridApi`. */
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
	// ── Rows from a server ───────────────────────────────────────────────────
	/** The rows come searched, filtered and sorted already. */
	get manual() {
		return this.#source.manual;
	}
	get loading() {
		return this.#source.loading;
	}
	/** More rows match than are here, so nothing worked out from these stands for all of them. */
	readonly partial = $derived.by(
		() => this.manual && (this.#source.rowCount ?? 0) > this.rows.length
	);
	/** How many rows match, the ones still on the server included. */
	readonly matching = $derived.by(
		() => (this.manual ? this.#source.rowCount : undefined) ?? this.filtered.length
	);
	/**
	 * The values a column's filter lists: the server's when it sent them, else the ones the rows
	 * hold, counted among `rows` unless only some of the rows are here.
	 */
	facetList = (column: GridColumn<T>, all: T[], rows: T[]): Facet[] => {
		const given = this.#source.facets?.[column.id];
		if (given) return facetsFrom(column, given);
		if (!this.partial) return facetsOf(column, all, rows);
		return facetsOf(column, all, []).map((facet) => ({ ...facet, count: undefined }));
	};

	// The figures of every matching row are the server's to give. The ones here are not it.
	readonly #served = $derived.by(
		() => this.manual && (this.partial || this.#source.totals !== undefined)
	);

	// A saved view may name a column that is gone.
	readonly #chosen = $derived.by(() => this.#source.grouping.filter((id) => this.column(id)));
	// Sections of some of the rows would add up to less than they hold, so there are none. What was
	// chosen is kept, and a view is saved and compared with it.
	readonly #grouping = $derived.by(() => (this.partial ? [] : this.#chosen));
	/** Ids of the columns the rows are sectioned by, outermost first. */
	get grouping() {
		return this.#grouping;
	}
	set grouping(ids) {
		this.#source.grouping = ids;
	}

	// ── Columns ──────────────────────────────────────────────────────────────
	readonly #byId = $derived.by(() => new Map(this.columns.map((c) => [c.id, c])));
	column = (id: string | undefined) => (id === undefined ? undefined : this.#byId.get(id));

	readonly #order = $derived.by(() => fullOrder(this.columns, this.#source.order));
	/** Every column in display order. The first is fixed; one that `order` leaves out comes last. */
	readonly arranged = $derived.by(() => [
		...this.columns.slice(0, 1),
		...this.#order.flatMap((id) => this.column(id) ?? [])
	]);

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
		this.#source.order = reorderShown(this.#order, ids);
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
		// Not while only some of the rows are here: see `partial`.
		return this.partial ? [] : this.columns.filter((c) => c.groupable);
	}

	// ── Rows ─────────────────────────────────────────────────────────────────
	// A new row nobody has named yet. It shows, but it is not among your rows until it has a name.
	#draft = $state.raw<T | null>(null);
	// A row just added, held first until the next sort, so it does not jump while you fill it in.
	#first = $state<string | null>(null);

	isDraft = (row: T) => row === this.#draft;
	/** The row with an id, the new one included. */
	rowOf = (id: string | undefined) => {
		if (this.#draft !== null && this.idOf(this.#draft) === id) return this.#draft;
		return this.rows.find((r) => this.idOf(r) === id);
	};

	/** A search is on: every section is open, to show each match. */
	get searching() {
		return this.query.trim() !== '';
	}
	readonly narrowed = $derived.by(
		() => this.searching || this.filters.some((f) => this.column(f.columnId) && isLive(f))
	);
	// What each row says, once for a whole search: formatting it again for every key typed is slow.
	readonly #texts = $derived.by(() =>
		this.rows.map((row) =>
			this.columns
				.map((c) => cellText(c, row))
				.join('\n')
				.toLowerCase()
		)
	);
	readonly searched = $derived.by(() => {
		if (!this.searching || this.manual) return this.rows;
		const needle = this.query.trim().toLowerCase();
		return this.rows.filter((_, i) => this.#texts[i].includes(needle));
	});
	/** The rows the search and the filters let through. */
	readonly filtered = $derived.by(() =>
		this.manual ? this.rows : filterRows(this.searched, this.columns, this.filters)
	);
	readonly sorted = $derived.by(() => {
		const rows = this.manual ? this.filtered : sortRows(this.filtered, this.columns, this.sort);
		if (this.#draft !== null) return [this.#draft, ...rows];
		const first = this.#first === null ? undefined : rows.find((r) => this.idOf(r) === this.#first);
		return first ? [first, ...rows.filter((r) => r !== first)] : rows;
	});

	/** Every row that shows, as one group: the last line of the table. */
	readonly all = $derived.by(() => {
		const known = this.#served ? (this.#source.totals ?? {}) : undefined;
		return this.#group('all', 0, null, '', '', this.sorted, {}, known);
	});
	readonly groups = $derived.by(() => this.#split(this.sorted, 0, '', {}));

	#group(
		key: string,
		depth: number,
		column: GridColumn<T> | null,
		value: string,
		label: string,
		rows: T[],
		within: Record<string, string>,
		/** The totals, when they are not for these rows to add up. One left out is blank. */
		known?: Record<string, number | null>
	): GridGroup<T> {
		const totals = Object.fromEntries(
			this.columns.flatMap((c) =>
				c.total ? [[c.id, known ? (known[c.id] ?? null) : totalOf(c, rows)]] : []
			)
		);
		return { kind: 'group', key, depth, column, value, label, rows, totals, children: [], within };
	}

	#split(rows: T[], depth: number, path: string, around: Record<string, string>): GridGroup<T>[] {
		const column = this.column(this.grouping[depth]);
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
				: optionLabel(column, value);
			const within = { ...around, [column.id]: value };
			const group = this.#group(key, depth, column, value, label, members, within);
			group.children = this.#split(members, depth + 1, `${key}/`, within);
			return group;
		});
		return this.#orderGroups(groups, column);
	}

	// By the sorted figure when asked to; else tags in the order of their options, dates and numbers
	// by value and the rest by name. The one without a value comes last.
	#orderGroups(groups: GridGroup<T>[], column: GridColumn<T>) {
		const by = this.sortGroups ? this.column(this.sort?.columnId) : undefined;
		if (by?.total) {
			const sign = this.sort?.direction === 'desc' ? -1 : 1;
			return groups.sort((a, b) => sign * ((a.totals[by.id] ?? 0) - (b.totals[by.id] ?? 0)));
		}
		const sorted = (groups: GridGroup<T>[], key: (g: GridGroup<T>) => CellValue) =>
			sortRows(
				groups,
				[{ id: 'key', header: '', type: column.type, accessor: (g) => (g.value ? key(g) : null) }],
				{ columnId: 'key', direction: 'asc' }
			);
		const { options } = column;
		if (!options && (isNumeric(column) || column.type === 'date'))
			return sorted(groups, (g) => column.accessor(g.rows[0]));
		const named = sorted(groups, (g) => g.label);
		if (!options || column.type !== 'tag') return named;
		const place = (g: GridGroup<T>) => options.findIndex((o) => o.value === g.value);
		return sorted(named, (g) => (place(g) < 0 ? options.length : place(g)));
	}

	/** The keys of the sections a row sits in, outermost first. */
	#pathOf(row: T) {
		let path = '';
		return this.grouping.map((id) => {
			const key = `${path}${id}:${String(this.column(id)?.accessor(row) ?? '')}`;
			path = `${key}/`;
			return key;
		});
	}

	// ── Opening and closing ──────────────────────────────────────────────────
	#opened = $state.raw<Opened | null>(null);
	readonly #view = $derived.by(() => this.grouping.join('/'));
	readonly #open = $derived.by((): Opened =>
		this.#opened?.for === this.#view
			? this.#opened
			: {
					for: this.#view,
					depth: (this.#source.defaultLevel ?? this.grouping.length + 1) - 1,
					toggled: {}
				}
	);

	isOpen = (group: GridGroup<T>) =>
		this.searching || (this.#open.toggled[group.key] ?? group.depth < this.#open.depth);

	toggle = (group: GridGroup<T>, open = !this.isOpen(group)) => {
		if (this.searching) return;
		this.#opened = { ...this.#open, toggled: { ...this.#open.toggled, [group.key]: open } };
	};

	/** 1 shows the outermost sections only. 0 when some were opened or closed by hand. */
	get level() {
		if (this.searching) return this.grouping.length + 1;
		return Object.keys(this.#open.toggled).length ? 0 : this.#open.depth + 1;
	}
	set level(level: number) {
		this.#opened = { for: this.#view, depth: level - 1, toggled: {} };
	}

	/** The props of `DepthMenu`. */
	get depthMenu() {
		return {
			levelCount: this.grouping.length + 1,
			level: this.level,
			onLevelChange: (level: number) => (this.level = level),
			disabled: this.searching
		};
	}

	// ── Lines ────────────────────────────────────────────────────────────────
	// One line per row for as long as the row is the same, so an edit only draws the rows it changed.
	readonly #rowLines = new WeakMap<object, RowLine<T>>();
	#lineOf(row: T): RowLine<T> {
		const key = this.idOf(row);
		const known = this.#rowLines.get(row as object);
		if (known?.key === key) return known;
		const line: RowLine<T> = { kind: 'row', key, row };
		this.#rowLines.set(row as object, line);
		return line;
	}

	/** Every line of the table in order: sections, the rows of the open ones, and subtotals. */
	readonly lines = $derived.by(() => {
		const out: GridLine<T>[] = [];
		const add = (rows: T[]) => {
			for (const row of rows) out.push(this.#lineOf(row));
		};
		const walk = (groups: GridGroup<T>[]) => {
			for (const group of groups) {
				out.push(group);
				if (!this.isOpen(group)) continue;
				if (group.children.length) walk(group.children);
				else add(group.rows);
				if (this.subtotals && group.rows.length)
					out.push({ kind: 'subtotal', key: `${group.key}#`, depth: group.depth, group });
			}
		};
		if (this.grouping.length) walk(this.groups);
		else add(this.sorted);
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
		// A few words about some of the rows would read as words about all of them. Only the last
		// line can be short of rows: there are no sections then.
		if (line.kind !== 'group' || (this.partial && group === this.all)) return '';
		return column.summary?.(group.rows) ?? '';
	}

	// ── Changing rows ────────────────────────────────────────────────────────
	#past = $state.raw<Step<T>[]>([]);
	#future = $state.raw<Step<T>[]>([]);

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
		return this.column(columnId)?.write?.(row, value) ?? { ...row, [columnId]: value };
	}

	/** Sets cells, as one step to undo. */
	edit(
		edits: CellEdit[],
		note = `Changed ${edits.length === 1 ? '1 cell' : `${edits.length} cells`}`
	) {
		const draft = this.#draft;
		if (draft !== null && edits.some((e) => e.rowId === this.idOf(draft)))
			return this.#fill(draft, edits);
		const patches = new Map<string, Patch<T>>();
		const wanted = new Set(edits.map((e) => e.rowId));
		this.rows.forEach((row, at) => {
			const id = this.idOf(row);
			if (wanted.has(id)) patches.set(id, { before: row, after: row, at, edits: [] });
		});
		for (const edit of edits) {
			const patch = patches.get(edit.rowId);
			if (!patch?.after) continue;
			const now = this.column(edit.columnId)?.accessor(patch.after);
			// The value it has already, as when you pick the same option again.
			if (Object.is(now, edit.value) || (isEmpty(now) && isEmpty(edit.value))) continue;
			patch.after = this.#write(patch.after, edit);
			patch.edits.push(edit);
		}
		const changed = [...patches.values()].filter((p) => p.edits.length);
		this.#take({ note, reason: 'edit', patches: changed });
	}

	// Naming a new row is what adds it.
	#fill(draft: T, edits: CellEdit[]) {
		const row = edits.reduce((r, e) => this.#write(r, e), draft);
		const name = cellText(this.columns[0], row);
		this.#draft = name ? null : row;
		if (name) this.insert([row], undefined, `Added ${name}`);
	}

	/** The columns `setAll` is for: editable, from a list. */
	get settable() {
		return this.columns.filter((c) => c.editable && c.options?.length);
	}

	/** Sets one column of several rows, such as the status of the ticked ones. */
	setAll(ids: string[], columnId: string, value: CellValue) {
		const label = optionLabel(this.column(columnId) ?? {}, value) || 'empty';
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
		const note = `Removed ${this.count(patches.length)}`;
		if (this.#take({ note, reason: 'remove', patches }))
			this.selection = this.selection.filter((id) => !gone.has(id));
	}

	undo() {
		const step = this.#past.at(-1);
		if (!step) return;
		if (!this.#send(this.#rebase(this.#reverse(step)), 'undo', `Undid: ${step.note}`)) return;
		this.#past = this.#past.slice(0, -1);
		this.#future = [...this.#future, step];
	}

	redo() {
		const step = this.#future.at(-1);
		if (!step) return;
		if (!this.#send(this.#rebase(step.patches), 'redo', step.note)) return;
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
		const toggled = { ...this.#open.toggled };
		this.#pathOf(row).forEach((key, depth) => {
			if (!(toggled[key] ?? depth < this.#open.depth)) toggled[key] = true;
		});
		this.#opened = { ...this.#open, toggled };
		// A title that cannot be typed is there already, so the row counts at once.
		if (this.columns[0].editable) this.#draft = row;
		else this.insert([row]);
		return id;
	}

	/** Takes back a new row that was never named. */
	dropDraft(id: string) {
		if (this.#draft === null || this.idOf(this.#draft) !== id) return false;
		this.#draft = null;
		return true;
	}

	#take(step: Step<T>) {
		if (!step.patches.length || !this.#send(step.patches, step.reason, step.note)) return false;
		this.#past = [...this.#past, step];
		this.#future = [];
		return true;
	}

	#reverse(step: Step<T>): Patch<T>[] {
		return step.patches.map((p) => ({
			before: p.after,
			after: p.before,
			at: p.at,
			edits: p.edits.map((e): CellEdit => {
				const column = this.column(e.columnId);
				return { ...e, value: column && p.before ? column.accessor(p.before) : null };
			})
		}));
	}

	// An older step, as it goes onto the rows there are now. A row may have changed since, from a save
	// or another person: then only the cells move. Or it may be gone, or back after a reload.
	#rebase(patches: Patch<T>[]): Patch<T>[] {
		const idIn = (p: Patch<T>) => this.idOf((p.before ?? p.after) as T);
		const wanted = new Set(patches.map(idIn));
		const now = new Map<string, T>();
		for (const row of this.rows) {
			const id = this.idOf(row);
			if (wanted.has(id)) now.set(id, row);
		}
		return patches.flatMap((p) => {
			const row = now.get(idIn(p));
			if (!p.before) return row ? [] : [p];
			if (!row) return [];
			if (!p.after) return [{ ...p, before: row }];
			if (row === p.before) return [p];
			return [{ ...p, before: row, after: p.edits.reduce<T>((r, e) => this.#write(r, e), row) }];
		});
	}

	/** Asks, then writes. False when the change was refused. */
	#send(patches: Patch<T>[], reason: GridChange<T>['reason'], note: string) {
		if (!patches.length) {
			// Every row of an older step is gone, or back already.
			this.note = 'Nothing left to change';
			return true;
		}
		const ok = this.#source.onChange?.({
			reason,
			note,
			edits: patches.flatMap((p) => p.edits),
			changed: patches.flatMap((p) => (p.before && p.after ? [p.after] : [])),
			added: patches.flatMap((p) => (!p.before && p.after ? [p.after] : [])),
			removed: patches.flatMap((p) => (p.before && !p.after ? [p.before] : []))
		});
		if (ok === false) return false;
		this.#put(patches);
		this.note = note;
		this.#mark(patches);
		return true;
	}

	#put(patches: Patch<T>[]) {
		const edited = new Map<string, T>();
		const gone = new Set<string>();
		const added: Patch<T>[] = [];
		for (const p of patches) {
			if (!p.before) added.push(p);
			else if (p.after) edited.set(this.idOf(p.before), p.after);
			else gone.add(this.idOf(p.before));
		}
		const rows = this.rows.flatMap((row) => {
			const id = this.idOf(row);
			if (gone.has(id)) return [];
			return [edited.get(id) ?? row];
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
		// The last line's figures are the server's then, and move when it answers.
		if (this.#served) groups.delete('all');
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
	/** The ticked rows. A ticked id whose row is gone does not count. */
	readonly selectedRows = $derived.by(() => this.#tickedOf(this.rows));
	/** The ones among them that the search and the filters let through. */
	readonly selectedShown = $derived.by(() => this.#tickedOf(this.filtered));
	#tickedOf(rows: T[]) {
		return this.ticked.size ? rows.filter((r) => this.ticked.has(this.idOf(r))) : [];
	}

	picked(rows: T[]): boolean | 'some' {
		if (!this.ticked.size || !rows.length) return false;
		const first = this.ticked.has(this.idOf(rows[0]));
		return rows.every((row) => this.ticked.has(this.idOf(row)) === first) ? first : 'some';
	}

	pick(rows: T[], on = this.picked(rows) !== true) {
		const ids = new Set(rows.map(this.idOf));
		const rest = this.selection.filter((id) => !ids.has(id));
		this.selection = on ? [...rest, ...ids] : rest;
	}

	// ── Filters ──────────────────────────────────────────────────────────────
	/** The filter in the popup. */
	filtering = $state.raw<OpenFilter | null>(null);

	/** Opens a column's filter under `opener`, or the filter with an id. `start` replaces its value. */
	openFilter(
		columnId: string,
		opener: HTMLElement | null,
		filterId?: string,
		start?: OpenFilter['initial']
	) {
		this.filtering = openedFilter(this.filters, columnId, opener, filterId, start);
	}

	/** Takes the search and every filter away. */
	clearFilters() {
		this.query = '';
		this.filters = [];
	}

	// ── Views ────────────────────────────────────────────────────────────────
	/** How the grid is set up now, to keep under a name. */
	get setup() {
		const { level, sort, sortGroups, filters, hidden } = this;
		return {
			grouping: this.#chosen,
			level: level || undefined,
			sort,
			sortGroups,
			filters,
			hidden,
			order: this.#order
		} satisfies Omit<GridView, 'id' | 'name'>;
	}

	/** Sets the grid up as a view says. */
	applyView(view: GridView) {
		this.query = '';
		this.grouping = view.grouping ?? [];
		this.#opened = null;
		if (view.level) this.level = view.level;
		this.sort = view.sort ?? null;
		this.sortGroups = view.sortGroups ?? false;
		this.filters = view.filters ?? [];
		this.hidden = view.hidden ?? [];
		this.#source.order = view.order;
		if (view.density) this.density = view.density;
	}

	/** Whether the grid still shows what a view says. Opening and closing sections does not count. */
	matches(view: GridView) {
		return viewMatches(
			{
				...view,
				grouping: view.grouping?.filter((id) => this.column(id)),
				order: fullOrder(this.columns, view.order)
			},
			{ ...this.setup, density: this.density }
		);
	}

	// ── The table on screen ──────────────────────────────────────────────────
	/** Set by the Table while it is there. */
	table = $state.raw<TableHandle<T> | null>(null);
	scrollTop = $state(0);
	get rowHeight() {
		return ROW_HEIGHT[this.density];
	}

	/** Scrolls a section to the top. */
	jump = (key: string) => this.table?.jump(key);
	/** Adds a row, in a section or on its own, and opens its title to type. Needs `createRow`. */
	add = (group: GridGroup<T> | null = null) => this.table?.add(group);
	/** Puts the focus on a cell, by its row. */
	focus = (cell: CellRef) => this.table?.focus(cell);
	/** Gives the focus back to the cell that had it last, for a control that goes away when used. */
	refocus = () => this.table?.refocus();

	// A short last section cannot scroll to the top, so a jump holds its name until the next scroll.
	jumped = $state.raw<{ key: string; top: number } | null>(null);
	/** Key of the outermost section at the top of the view. */
	readonly here = $derived.by(() => {
		const held = this.bars.find((b) => b.group.key === this.jumped?.key);
		const top = this.bars.findLast(
			(b) => b.group.depth === 0 && b.index * this.rowHeight <= this.scrollTop + 1
		);
		return (held ?? top)?.group.key ?? null;
	});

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
		const { numbers, sum } = figuresOf(across.flatMap((c) => rows.map(c.accessor)));
		if (!numbers) return { cells };
		const show = (n: number) => formatNumber(across[0], n);
		return { cells, figures: { sum: show(sum), average: show(sum / numbers) } };
	});

	// ── Export ───────────────────────────────────────────────────────────────
	/** The rows that match as CSV, in the order on screen, closed sections included and hidden columns not. */
	csv() {
		const inOrder = (groups: GridGroup<T>[]): T[] =>
			groups.flatMap((g) => (g.children.length ? inOrder(g.children) : g.rows));
		const columns = this.arranged.filter((c, i) => i === 0 || !this.hidden.includes(c.id));
		return toCsv(this.grouping.length ? inOrder(this.groups) : this.sorted, columns);
	}
}

/** What `children` of Root gets, and `useDataGrid()` returns: the grid without what only its own parts need. */
export type DataGridApi<T> = Omit<
	DataGridState<T>,
	| 'table'
	| 'scrollTop'
	| 'jumped'
	| 'bounds'
	| 'dragged'
	| 'changed'
	| 'filtering'
	| 'draft'
	| 'dropDraft'
	| 'isDraft'
>;

// The class is generic and a context is not: each part gets the type of its own rows back.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const [get, set] = createContext<DataGridState<any>>();

export const setDataGrid = <T>(grid: DataGridState<T>) =>
	untrack(() => set(grid)) as DataGridState<T>;

/** For the kit's own parts. */
export const useGrid = <T>() => get() as DataGridState<T>;

/** The grid around a part of your own. */
export const useDataGrid = <T>(): DataGridApi<T> => useGrid<T>();
