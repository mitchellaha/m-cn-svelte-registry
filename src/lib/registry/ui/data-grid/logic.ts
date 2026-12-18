import type {
	Aggregate,
	CellValue,
	ColumnFilter,
	FacetOption,
	FilterOperator,
	InputKind,
	GridColumn,
	GridColumnDef,
	GridView,
	SortState,
	TagTone
} from './types.js';

export const isEmpty = (value: CellValue) => value === null || value === undefined || value === '';

export const columnWidth = <T>(column: GridColumn<T>) => column.width ?? 150;

/** The narrowest and widest a column can be dragged, in pixels. */
export const MIN_COLUMN_WIDTH = 60;
export const MAX_COLUMN_WIDTH = 1200;

export const minWidthOf = <T>(column: GridColumn<T>) =>
	Math.max(MIN_COLUMN_WIDTH, column.minWidth ?? MIN_COLUMN_WIDTH);

export const clampWidth = (px: number, min = MIN_COLUMN_WIDTH) =>
	Math.round(Math.min(MAX_COLUMN_WIDTH, Math.max(min, px)));

/**
 * The own width to give a column for it to show at `px`, where spare room is shared out in
 * proportion: widening one leaves less for all. `others` is the own width of the rest together.
 */
export const shareFor = (px: number, others: number, room: number) =>
	others > 0 && px + others < room ? (px * others) / (room - px) : px;

// ── Column order ─────────────────────────────────────────────────────────

/** Ids of every column after the first: the ones `order` names, then any it leaves out, so a new column still shows. */
export const fullOrder = <T>(columns: GridColumn<T>[], order: string[] = []) => {
	const ids = columns.slice(1).map((c) => c.id);
	return [...new Set([...order.filter((id) => ids.includes(id)), ...ids])];
};

/** The whole order after the columns that show were put in the order `next`. Hidden ones keep their place. */
export function reorderShown(order: string[], next: string[]) {
	const queue = [...next];
	return order.map((id) => (next.includes(id) ? (queue.shift() ?? id) : id));
}

/** The ids with one moved a place left or right. Unchanged at either end. */
export function moveBy(ids: string[], id: string, step: -1 | 1) {
	const at = ids.indexOf(id);
	return at < 0 || ids[at + step] === undefined
		? ids
		: ids.with(at, ids[at + step]).with(at + step, id);
}

export const isNumeric = <T>(column: Pick<GridColumn<T>, 'type'>) =>
	column.type === 'number' || column.type === 'currency' || column.type === 'percent';

// Marked pure, so an app that takes only the small parts does not ship them.
const percent = /* @__PURE__ */ new Intl.NumberFormat('en-US', {
	style: 'percent',
	minimumFractionDigits: 1
});
/** A share as the percent people type and read: 0.4266 is 42.7. */
const asPercent = (share: number) => Math.round(share * 1000) / 10;
const number = /* @__PURE__ */ new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
// A fixed zone, so prerendered HTML and the browser print the same day.
const date = /* @__PURE__ */ new Intl.DateTimeFormat('en-US', {
	month: 'short',
	day: 'numeric',
	year: 'numeric',
	timeZone: 'UTC'
});

const money = new Map<string, Intl.NumberFormat>();
function currency(code: string) {
	let format = money.get(code);
	if (!format) {
		try {
			format = new Intl.NumberFormat('en-US', {
				style: 'currency',
				currency: code,
				maximumFractionDigits: 0
			});
		} catch {
			// Not a currency code: the plain number is better than a table that does not render.
			format = number;
		}
		money.set(code, format);
	}
	return format;
}

export function formatNumber<T>(column: GridColumn<T>, value: number) {
	if (column.format) return column.format(value);
	if (column.type === 'currency') return currency(column.currency ?? 'USD').format(value);
	if (column.type === 'percent') return percent.format(value);
	return number.format(value);
}

/** The option a value names, for its label and tone. */
export const optionOf = <T>(column: Pick<GridColumn<T>, 'options'>, value: CellValue) =>
	column.options?.find((o) => o.value === value);

/** An option as people read it. A value that is not one of them shows as it is. */
export const optionLabel = <T>(column: Pick<GridColumn<T>, 'options'>, value: CellValue) =>
	optionOf(column, value)?.label ?? String(value ?? '');

/** How a column with options shows one: an avatar and a name, or a tag. */
export const chipVariant = <T>(column: Pick<GridColumn<T>, 'type'>) =>
	column.type === 'person' ? 'person' : 'tag';

/** The cell as text: what search matches, what copy puts on the clipboard. */
export function cellText<T>(column: GridColumn<T>, row: T): string {
	const value = column.accessor(row);
	if (isEmpty(value)) return '';
	if (typeof value === 'number') return formatNumber(column, value);
	if (typeof value === 'boolean') return value ? 'True' : 'False';
	if (column.type === 'date') {
		const parsed = new Date(String(value));
		return Number.isNaN(parsed.getTime()) ? String(value) : date.format(parsed);
	}
	return optionLabel(column, value);
}

export function searchRows<T>(rows: T[], columns: GridColumn<T>[], query: string) {
	const needle = query.trim().toLowerCase();
	if (!needle) return rows;
	return rows.filter((row) =>
		columns.some((column) => cellText(column, row).toLowerCase().includes(needle))
	);
}

const collator = /* @__PURE__ */ new Intl.Collator(undefined, { numeric: true });

// One number per row to sort by, worked out once: numbers and days as they are, text by its place
// among the distinct texts. NaN for an empty cell.
function sortKeys<T>(rows: T[], column: GridColumn<T>) {
	const values = rows.map((row) => column.accessor(row));
	const keys = values.map((value) =>
		isEmpty(value)
			? NaN
			: typeof value === 'string'
				? column.type === 'date'
					? Date.parse(value)
					: NaN
				: Number(value)
	);
	if (values.every((value, i) => isEmpty(value) || !Number.isNaN(keys[i]))) return keys;
	const texts = [...new Set(values.filter((v) => !isEmpty(v)).map(String))].sort(collator.compare);
	const places = new Map(texts.map((text, i) => [text, i]));
	return values.map((value) => (isEmpty(value) ? NaN : (places.get(String(value)) ?? NaN)));
}

/**
 * Columns written with TanStack Table's names, as the grid's own. Columns that are the grid's own
 * already come back as they are.
 */
export function fromColumnDefs<T>(
	defs: readonly (GridColumn<T> | GridColumnDef<T>)[]
): GridColumn<T>[] {
	return defs.map((def) => {
		if ('accessor' in def) return def;
		const { accessorKey: key, accessorFn, meta } = def;
		const id = def.id ?? key;
		if (id === undefined || (key === undefined && !accessorFn))
			throw new Error('A grid column needs an accessorKey, or an id with an accessorFn.');
		return {
			// An edit goes to the key the value came from, when the column is called something else.
			...(key !== undefined &&
				key !== id && { write: (row: T, value: CellValue) => ({ ...row, [key]: value }) }),
			...meta,
			type: meta?.type ?? 'text',
			id,
			header: def.header ?? id,
			accessor: accessorFn ?? ((row: T) => row[key as keyof T] as CellValue)
		};
	});
}

/** Empty cells sort last in both directions. */
export function sortRows<T>(rows: T[], columns: GridColumn<T>[], sort: SortState) {
	const column = sort && columns.find((c) => c.id === sort.columnId);
	if (!sort || !column) return rows;
	const sign = sort.direction === 'asc' ? 1 : -1;
	const keys = sortKeys(rows, column);
	const places = rows.map((_, i) => i);
	places.sort((a, b) => {
		const x = keys[a];
		const y = keys[b];
		if (Number.isNaN(x) || Number.isNaN(y))
			return Number(Number.isNaN(x)) - Number(Number.isNaN(y));
		return (x - y) * sign;
	});
	return places.map((i) => rows[i]);
}

export const AGGREGATE_LABELS: Record<Aggregate, string> = {
	none: 'None',
	count: 'Count',
	filled: 'Count filled',
	empty: 'Count empty',
	percentFilled: 'Percent filled',
	sum: 'Sum',
	avg: 'Average',
	min: 'Min',
	max: 'Max'
};

/** The label next to the figure in the footer. */
export const AGGREGATE_SHORT: Record<Aggregate, string> = {
	...AGGREGATE_LABELS,
	filled: 'Filled',
	empty: 'Empty',
	percentFilled: 'Filled'
};

const COUNTS: Aggregate[] = ['none', 'count', 'filled', 'empty', 'percentFilled'];
const FIGURES: Aggregate[] = [...COUNTS, 'sum', 'avg', 'min', 'max'];

export const aggregatesFor = <T>(column: GridColumn<T>) => (isNumeric(column) ? FIGURES : COUNTS);

/** The numbers among some cells, and how many hold anything at all. */
export function figuresOf(values: Iterable<CellValue>) {
	const out = { filled: 0, numbers: 0, sum: 0, min: Infinity, max: -Infinity };
	for (const value of values) {
		if (isEmpty(value)) continue;
		out.filled++;
		if (typeof value !== 'number' || Number.isNaN(value)) continue;
		out.numbers++;
		out.sum += value;
		if (value < out.min) out.min = value;
		if (value > out.max) out.max = value;
	}
	return out;
}

export function aggregate<T>(column: GridColumn<T>, rows: T[], kind: Aggregate): string {
	if (kind === 'none') return '';
	if (kind === 'count') return number.format(rows.length);
	const { filled, numbers, sum, min, max } = figuresOf(rows.map(column.accessor));
	if (kind === 'filled') return number.format(filled);
	if (kind === 'empty') return number.format(rows.length - filled);
	if (kind === 'percentFilled')
		return rows.length ? `${Math.round((filled / rows.length) * 100)}%` : '0%';
	if (!numbers) return '';
	const result = kind === 'sum' ? sum : kind === 'avg' ? sum / numbers : kind === 'min' ? min : max;
	return formatNumber(column, result);
}

/**
 * The value that typed or pasted text stands for in a column: null when it is empty ('' for plain
 * text). Undefined when it does not fit, as letters in a number cell do not.
 */
export function parseEdit<T>(column: GridColumn<T>, text: string): CellValue {
	const trimmed = text.trim();
	if (column.type === 'boolean') {
		if (/^(true|yes|1)$/i.test(trimmed)) return true;
		return /^(false|no|0|)$/i.test(trimmed) ? false : undefined;
	}
	if (column.options) {
		if (!trimmed) return null;
		const wanted = trimmed.toLowerCase();
		return column.options.find((o) => [o.value, o.label].some((v) => v?.toLowerCase() === wanted))
			?.value;
	}
	if (column.type === 'date') {
		if (!trimmed) return null;
		// `Date` reads a day in almost anything, "Store 5" included, so ask for a whole date.
		return /\d{4}|\d+[/.-]\d+[/.-]\d+/.test(trimmed) ? dayOf(trimmed) || undefined : undefined;
	}
	if (!isNumeric(column)) return trimmed;
	if (!trimmed) return null;
	// Letters alone would be stripped to nothing, which Number() reads as 0.
	if (!/\d/.test(trimmed)) return undefined;
	// A spreadsheet may write a negative number in brackets.
	const sign = /^\(.*\)$/.test(trimmed) ? -1 : 1;
	const parsed = sign * Number(trimmed.replace(/\u2212/g, '-').replace(/[^0-9.eE+-]/g, ''));
	if (Number.isNaN(parsed)) return undefined;
	return column.type === 'percent' ? parsed / 100 : parsed;
}

/** The text an editor starts with: the raw value, not the formatted one. */
export function editText<T>(column: GridColumn<T>, row: T) {
	const value = column.accessor(row);
	if (column.type === 'percent' && typeof value === 'number') return String(asPercent(value));
	return isEmpty(value) ? '' : String(value);
}

// ── Editing input ────────────────────────────────────────────────────────

/** What opens to edit a cell: an input, a list of the options, a calendar, or nothing but a flip. Null when it cannot be edited. */
export const editorOf = <T>(
	column: Pick<GridColumn<T>, 'type' | 'editable' | 'options'>
): 'text' | 'list' | 'calendar' | 'switch' | null =>
	!column.editable
		? null
		: column.type === 'boolean'
			? 'switch'
			: column.options
				? 'list'
				: column.type === 'date'
					? 'calendar'
					: 'text';

export const inputKind = <T>(column: Pick<GridColumn<T>, 'type' | 'inputType'>): InputKind =>
	column.inputType ?? (column.type === 'domain' ? 'url' : isNumeric(column) ? 'decimal' : 'text');

/** `type` and `inputmode` for a kind, plus the attributes that keep autofill and spell check out of a data field. */
export function inputAttrs(kind: InputKind) {
	const quiet = {
		spellcheck: false,
		autocomplete: 'off',
		autocorrect: 'off',
		'data-1p-ignore': '',
		'data-lpignore': 'true'
	} as const;
	if (kind === 'email') return { ...quiet, type: 'email', inputmode: 'email' } as const;
	if (kind === 'tel') return { ...quiet, type: 'tel', inputmode: 'tel' } as const;
	if (kind === 'text') return { ...quiet, type: 'text' } as const;
	return { ...quiet, type: 'text', inputmode: kind } as const;
}

const CONTROLS = 'input, textarea, select, button, a[href], [contenteditable], [role="button"]';

/** Whether the event came from a control inside the cell, which keeps its own keys and presses. */
export function fromControl(event: Event, cell: Element | null | undefined) {
	const control = (event.target as Element).closest(CONTROLS);
	return !!control && control !== cell && (!cell || cell.contains(control));
}

/**
 * Shift+F10 and the menu key, which a browser does not send to a cell: opens the right-click menu
 * at the cell. `row` is the selector of a row that has one.
 */
export function menuKey(event: KeyboardEvent, row: string) {
	if (!((event.shiftKey && event.key === 'F10') || event.key === 'ContextMenu')) return;
	const el = event.target as HTMLElement;
	if (!el.closest(row) || el.closest('input, textarea')) return;
	event.preventDefault();
	const { left, bottom } = el.getBoundingClientRect();
	el.dispatchEvent(
		new MouseEvent('contextmenu', {
			bubbles: true,
			cancelable: true,
			clientX: left + 8,
			clientY: bottom
		})
	);
}

// ── Export ───────────────────────────────────────────────────────────────

/** The rows as CSV: numbers and dates as stored, options by their label. */
export function toCsv<T>(rows: T[], columns: GridColumn<T>[]) {
	// A spreadsheet runs text that starts like a formula.
	const quote = (raw: string) => {
		const text = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
		return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
	};
	const field = (column: GridColumn<T>, row: T) => {
		const value = column.accessor(row);
		if (isEmpty(value)) return '';
		// A rate to four places; the rest of its digits are noise.
		if (column.type === 'percent') return String(Math.round(Number(value) * 10_000) / 10_000);
		if (typeof value !== 'string') return String(value);
		return quote(column.type === 'date' ? value : cellText(column, row));
	};
	return [
		columns.map((c) => quote(c.header)).join(','),
		...rows.map((row) => columns.map((c) => field(c, row)).join(','))
	].join('\r\n');
}

/** Saves text as a CSV file. */
export function downloadCsv(filename: string, text: string) {
	// The mark at the start makes a spreadsheet read the file as UTF-8.
	const url = URL.createObjectURL(new Blob(['\uFEFF', text], { type: 'text/csv;charset=utf-8' }));
	const link = document.createElement('a');
	link.href = url;
	link.download = filename;
	link.click();
	// Some browsers start the download after the click returns.
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ── Views ────────────────────────────────────────────────────────────────

/** Whether the table still shows what `view` says. Filter ids do not count; density only if the view names one. */
export function viewMatches(
	view: GridView,
	now: {
		sort: SortState;
		filters: ColumnFilter[];
		hidden: string[];
		order: string[];
		density: string;
		grouping?: string[];
		sortGroups?: boolean;
	}
) {
	const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);
	const filters = view.filters ?? [];
	return (
		view.sort?.columnId === now.sort?.columnId &&
		view.sort?.direction === now.sort?.direction &&
		filters.length === now.filters.length &&
		filters.every((f, i) => {
			const other = now.filters[i];
			return (
				f.columnId === other.columnId && f.operator === other.operator && f.value === other.value
			);
		}) &&
		same([...(view.hidden ?? [])].sort(), [...now.hidden].sort()) &&
		same(view.order ?? [], now.order) &&
		(!view.density || view.density === now.density) &&
		same(view.grouping ?? [], now.grouping ?? []) &&
		!!view.sortGroups === !!now.sortGroups
	);
}

// ── Filters ──────────────────────────────────────────────────────────────

export const OPERATOR_LABELS: Record<FilterOperator, string> = {
	contains: 'contains',
	notContains: 'does not contain',
	is: 'is',
	isNot: 'is not',
	anyOf: 'is any of',
	noneOf: 'is none of',
	gt: 'greater than',
	lt: 'less than',
	gte: 'at least',
	lte: 'at most',
	eq: 'equals',
	range: 'between',
	empty: 'is empty',
	notEmpty: 'is not empty',
	isTrue: 'is true',
	isFalse: 'is false',
	on: 'is',
	before: 'is before',
	after: 'is after',
	between: 'is between',
	within: 'is in'
};

/** Whether the column filters by picking values from a list. */
export const isFaceted = <T>(column: GridColumn<T>) =>
	column.type === 'tag' || column.type === 'person' || !!column.facet || !!column.values;

/**
 * The operators a column's filter offers, the default first. `is`, `isNot`, `gt` and `lt` are
 * not offered any more but still match, so saved views keep working.
 */
export function operatorsFor<T>(
	column: Pick<GridColumn<T>, 'type' | 'facet' | 'values'>
): FilterOperator[] {
	const { type } = column;
	if (type === 'boolean') return ['isTrue', 'isFalse'];
	if (type === 'date') return ['within', 'between', 'on', 'before', 'after', 'empty', 'notEmpty'];
	if (type === 'number' || type === 'currency' || type === 'percent')
		return ['range', 'gte', 'lte', 'eq', 'empty', 'notEmpty'];
	if (isFaceted(column as GridColumn<T>)) {
		const list: FilterOperator[] = ['anyOf', 'noneOf'];
		return type === 'tag' || type === 'person'
			? [...list, 'empty', 'notEmpty']
			: [...list, 'contains', 'notContains', 'empty', 'notEmpty'];
	}
	return ['contains', 'notContains', 'empty', 'notEmpty'];
}

/** The operator a filter reads as: a range open at one end is "at least" or "at most". */
export function shownOperator(filter: Pick<ColumnFilter, 'operator' | 'value'>): FilterOperator {
	if (filter.operator === 'range') {
		const { min, max } = rangeOf(filter.value);
		if (min !== undefined && max === undefined) return 'gte';
		if (max !== undefined && min === undefined) return 'lte';
	}
	return filter.operator;
}

/** The operator as a chip reads it. */
export const operatorLabel = (filter: Pick<ColumnFilter, 'operator' | 'value'>) =>
	OPERATOR_LABELS[shownOperator(filter)];

/** Operators that take no value. */
export const VALUELESS = new Set<FilterOperator>(['empty', 'notEmpty', 'isTrue', 'isFalse']);

export const NUMERIC_OPERATORS = new Set<FilterOperator>(['gt', 'lt', 'gte', 'lte', 'eq', 'range']);

export const LIST_OPERATORS = new Set<FilterOperator>(['anyOf', 'noneOf']);

/** Which input an operator takes. Operators of one family read their value the same way. */
export function operatorFamily(op: FilterOperator) {
	if (LIST_OPERATORS.has(op)) return 'list';
	if (op === 'range') return 'range';
	if (NUMERIC_OPERATORS.has(op)) return 'number';
	if (op === 'on' || op === 'before' || op === 'after') return 'day';
	if (op === 'between' || op === 'within') return op;
	if (VALUELESS.has(op)) return 'none';
	return 'text';
}

/** Whether a filter can switch from one operator to the other and keep its value. */
export const keepsValue = (from: FilterOperator, to: FilterOperator) =>
	operatorFamily(from) === operatorFamily(to);

/** The values of an `anyOf` or `noneOf` filter. A plain string is one value. */
export function listOf(value: string): string[] {
	if (!value.startsWith('[')) return value ? [value] : [];
	try {
		const parsed: unknown = JSON.parse(value);
		return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
	} catch {
		return [];
	}
}

export const toList = (values: string[]) => JSON.stringify(values);

/** The two ends of a number `range`. Either may be missing. */
export function rangeOf(value: string): { min?: number; max?: number } {
	const [a = '', b = ''] = value.split('..');
	const read = (s: string) => (s.trim() === '' ? undefined : parseNumber(s));
	const min = read(a);
	const max = read(b);
	return {
		min: min === undefined || Number.isNaN(min) ? undefined : min,
		max: max === undefined || Number.isNaN(max) ? undefined : max
	};
}

/** The separate values a cell holds, as a filter compares them: lower-cased. */
function cellValues<T>(column: GridColumn<T>, row: T): string[] {
	if (column.values) return column.values(row).map((v) => v.toLowerCase());
	const value = column.accessor(row);
	return isEmpty(value) ? [] : [String(value).toLowerCase()];
}

/** One value a column holds, for the filter's list: how often it shows in `rows`. */
export type Facet = { value: string; label: string; count?: number; tone?: TagTone };

/**
 * The values to pick from in a column's filter, with how many of `rows` hold each. A column's
 * own options come first in their order; values found in the rows follow, most common first.
 */
export function facetsOf<T>(column: GridColumn<T>, all: T[], rows: T[]): Facet[] {
	// Keyed lower-cased, as a filter compares them: "PSC" and "psc" are one value, shown as first
	// seen.
	const counts = new Map<string, number>();
	const seen = new Map<string, { value: string; label: string }>();
	const add = (row: T, into: Map<string, number> | null) => {
		const raw = column.values ? column.values(row) : [column.accessor(row)];
		for (const v of raw) {
			if (isEmpty(v as CellValue)) continue;
			const value = String(v);
			const key = value.toLowerCase();
			if (into) into.set(key, (into.get(key) ?? 0) + 1);
			else if (!seen.has(key))
				seen.set(key, { value, label: column.values ? value : cellText(column, row) || value });
		}
	};
	for (const row of all) add(row, null);
	for (const row of rows) add(row, counts);
	const options = column.options ?? [];
	const known = new Set(options.map((o) => o.value.toLowerCase()));
	const count = (value: string) => counts.get(value.toLowerCase()) ?? 0;
	const found = [...seen.entries()]
		.filter(([key]) => !known.has(key))
		.map(([, v]) => v)
		.sort((a, b) => count(b.value) - count(a.value) || collator.compare(a.value, b.value));
	return [
		...options.map((o) => ({
			value: o.value,
			label: o.label ?? o.value,
			count: count(o.value),
			tone: o.tone
		})),
		...found.map((v) => ({ ...v, count: count(v.value) }))
	];
}

/** The list for a column whose values a server sent: its options keep their label and color. */
export function facetsFrom<T>(column: GridColumn<T>, given: FacetOption[]): Facet[] {
	// Lower-cased, as `facetsOf` and a filter compare them.
	const options = new Map(column.options?.map((o) => [o.value.toLowerCase(), o]));
	return given.map(({ value, label, count }) => {
		const option = options.get(value.toLowerCase());
		return { value, label: label ?? option?.label ?? value, count, tone: option?.tone };
	});
}

// ── Date filters ─────────────────────────────────────────────────────────
// Days are compared as `YYYY-MM-DD` text. A plain day is taken as written (cells print it in
// UTC, so it never shifts); a timestamp counts on the user's local calendar day.

export const DATE_OPERATORS = new Set<FilterOperator>([
	'on',
	'before',
	'after',
	'between',
	'within'
]);

/** The periods of `within`. They are worked out when the rows are filtered, so a saved filter keeps up with the calendar. */
export const PERIODS: Record<string, string> = {
	today: 'today',
	'this-week': 'this week',
	'this-month': 'this month',
	'next-30': 'the next 30 days',
	'last-30': 'the last 30 days'
};

export const isDay = (text: string | undefined): text is string =>
	!!text && /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text));

/** The day a cell holds, or '' when it holds no date. */
export function dayOf(value: CellValue) {
	if (typeof value !== 'string' || !value) return '';
	if (isDay(value)) return value;
	// A timestamp falls on the user's own calendar day, as `today()` does: 8pm in Chicago is
	// still today there, though it is already tomorrow in UTC.
	const parsed = new Date(value);
	if (Number.isNaN(parsed.getTime())) return '';
	const pad = (n: number) => String(n).padStart(2, '0');
	return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}`;
}

const formatDay = (day: string) => date.format(new Date(day));

function addDays(day: string, days: number) {
	const next = new Date(day);
	next.setUTCDate(next.getUTCDate() + days);
	return next.toISOString().slice(0, 10);
}

/** Today on the user's own calendar. */
export function today() {
	const now = new Date();
	return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
		.toISOString()
		.slice(0, 10);
}

/** The first and last day a date filter lets through. `null` while its value is not complete. */
export function dateBounds(
	operator: FilterOperator,
	value: string,
	now = today()
): { from?: string; to?: string } | null {
	if (operator === 'within') {
		if (value === 'today') return { from: now, to: now };
		if (value === 'next-30') return { from: now, to: addDays(now, 30) };
		if (value === 'last-30') return { from: addDays(now, -30), to: now };
		if (value === 'this-week') {
			// Weeks start on Monday.
			const weekday = (new Date(now).getUTCDay() + 6) % 7;
			return { from: addDays(now, -weekday), to: addDays(now, 6 - weekday) };
		}
		if (value === 'this-month') {
			const end = new Date(Date.UTC(Number(now.slice(0, 4)), Number(now.slice(5, 7)), 0));
			return { from: `${now.slice(0, 8)}01`, to: end.toISOString().slice(0, 10) };
		}
		return null;
	}
	if (operator === 'between') {
		const [a, b] = value.split('..');
		return isDay(a) && isDay(b) ? { from: a < b ? a : b, to: a < b ? b : a } : null;
	}
	if (!isDay(value)) return null;
	if (operator === 'on') return { from: value, to: value };
	if (operator === 'before') return { to: addDays(value, -1) };
	return { from: addDays(value, 1) };
}

export const parseNumber = (text: string) => Number(text.replace(/[\s,]/g, ''));

/** The test a filter puts to each row, with its value read once. Null while it still waits for one. */
function filterTest<T>(column: GridColumn<T>, filter: ColumnFilter): ((row: T) => boolean) | null {
	const { operator } = filter;
	if (!isLive(filter)) return null;
	const read = column.accessor;
	if (operator === 'empty') return (row) => isEmpty(read(row));
	if (operator === 'notEmpty') return (row) => !isEmpty(read(row));
	if (operator === 'isTrue') return (row) => read(row) === true;
	if (operator === 'isFalse') return (row) => read(row) !== true;
	if (DATE_OPERATORS.has(operator)) {
		const bounds = dateBounds(operator, filter.value);
		if (!bounds) return null;
		const { from, to } = bounds;
		return (row) => {
			const day = dayOf(read(row));
			return !!day && (!from || day >= from) && (!to || day <= to);
		};
	}
	if (LIST_OPERATORS.has(operator)) {
		const picked = new Set(listOf(filter.value).map((v) => v.toLowerCase()));
		return (row) => cellValues(column, row).some((v) => picked.has(v)) === (operator === 'anyOf');
	}
	const needle = filter.value.trim().toLowerCase();
	if (NUMERIC_OPERATORS.has(operator)) {
		const n = parseNumber(needle);
		if (operator !== 'range' && Number.isNaN(n)) return null;
		const { min = -Infinity, max = Infinity } = rangeOf(needle);
		return (row) => {
			const raw = read(row);
			if (typeof raw !== 'number') return false;
			// A percent is filtered by the number people read: 42 for 42%.
			const value = column.type === 'percent' ? asPercent(raw) : raw;
			if (operator === 'range') return value >= min && value <= max;
			if (operator === 'gt') return value > n;
			if (operator === 'lt') return value < n;
			if (operator === 'gte') return value >= n;
			if (operator === 'lte') return value <= n;
			return value === n;
		};
	}
	const stored = (row: T) => String(read(row) ?? '').toLowerCase();
	if (operator === 'is' || operator === 'isNot')
		return (row) =>
			(cellValues(column, row).includes(needle) || stored(row) === needle) === (operator === 'is');
	// Also what the cell shows: a date reads "Mar 1, 2027" but is stored as 2027-03-01.
	return (row) =>
		(stored(row).includes(needle) || cellText(column, row).toLowerCase().includes(needle)) ===
		(operator !== 'notContains');
}

/** Whether a filter narrows the rows yet: a valueless operator, or one with its value set. */
export function isLive(filter: Pick<ColumnFilter, 'operator' | 'value'>) {
	if (VALUELESS.has(filter.operator)) return true;
	if (LIST_OPERATORS.has(filter.operator)) return listOf(filter.value).length > 0;
	if (filter.operator === 'range') {
		const { min, max } = rangeOf(filter.value);
		return min !== undefined || max !== undefined;
	}
	if (DATE_OPERATORS.has(filter.operator))
		return dateBounds(filter.operator, filter.value) !== null;
	return filter.value.trim() !== '';
}

/** A filter that still waits for its value does not narrow the rows. */
export function filterRows<T>(rows: T[], columns: GridColumn<T>[], filters: ColumnFilter[]) {
	const tests = filters.flatMap((filter) => {
		const column = columns.find((c) => c.id === filter.columnId);
		return (column && filterTest(column, filter)) ?? [];
	});
	return tests.length ? rows.filter((row) => tests.every((test) => test(row))) : rows;
}

/** A filter open in the popup. */
export type OpenFilter = {
	columnId: string;
	/** The filter it replaces. */
	filterId?: string;
	/** What the form starts from. */
	initial?: { operator: FilterOperator; value: string };
	/** It was moved to another column or operator, so one with no value leaves the old one as it was. */
	switched: boolean;
	/** What it opens under, and what gets the focus back. */
	opener: HTMLElement | null;
};

/** Opens a filter: the one named, or the column's own, so it is edited and not added twice. `start` replaces its value. */
export function openedFilter(
	filters: ColumnFilter[],
	columnId: string,
	opener: HTMLElement | null,
	filterId?: string,
	start?: OpenFilter['initial']
): OpenFilter {
	const saved = filters.find((f) => (filterId ? f.id === filterId : f.columnId === columnId));
	const initial = start ?? (saved?.columnId === columnId ? saved : undefined);
	return { columnId, filterId: saved?.id, initial, switched: !!start, opener };
}

/** The filters with the open one applied. One per column; one left without a value goes away. */
export function applyFilter(
	filters: ColumnFilter[],
	{ columnId, filterId, switched }: OpenFilter,
	operator: FilterOperator,
	value: string
) {
	if (!isLive({ operator, value }))
		return switched ? filters : filters.filter((f) => f.id !== filterId);
	const next = {
		id: filterId ?? `f-${columnId}-${Date.now().toString(36)}`,
		columnId,
		operator,
		value
	};
	// A filter moved onto a column replaces the one already there, and keeps its own place.
	const kept = filters.filter((f) => f.id === next.id || f.columnId !== columnId);
	return filterId ? kept.map((f) => (f.id === filterId ? next : f)) : [...kept, next];
}

/** The value as a filter chip shows it: an option's label, a day or a period in words. '' while a range is not complete. */
export function filterValueLabel<T>(column: GridColumn<T>, value: string) {
	const shown = (n: number) => (column.type === 'percent' ? `${n}%` : formatNumber(column, n));
	if (column.type === 'date') {
		if (PERIODS[value]) return PERIODS[value];
		const [a, b] = value.split('..');
		if (b !== undefined) return isDay(a) && isDay(b) ? `${formatDay(a)} and ${formatDay(b)}` : '';
		if (isDay(a)) return formatDay(a);
	}
	if (value.startsWith('[')) {
		const names = listOf(value).map((v) => optionLabel(column, v));
		return names.length > 2
			? `${names.slice(0, 2).join(', ')} +${names.length - 2}`
			: names.join(', ');
	}
	if (isNumeric(column)) {
		if (value.includes('..')) {
			const { min, max } = rangeOf(value);
			if (min !== undefined && max !== undefined) return `${shown(min)} and ${shown(max)}`;
			if (min !== undefined) return shown(min);
			if (max !== undefined) return shown(max);
			return '';
		}
		const n = parseNumber(value);
		return Number.isNaN(n) ? value : shown(n);
	}
	return optionLabel(column, value);
}

/**
 * Home, End and the Page keys in a cell's input. On a Mac they scroll the table away from what you
 * type; here Home and End move the caret, as elsewhere. True when the key is dealt with.
 */
export function caretKeys(event: KeyboardEvent): boolean {
	const { key, shiftKey } = event;
	if (event.metaKey || event.ctrlKey || event.altKey) return false;
	if (key === 'PageUp' || key === 'PageDown') event.preventDefault();
	else if (key === 'Home' || key === 'End') {
		event.preventDefault();
		const input = event.target as HTMLInputElement;
		const to = key === 'Home' ? 0 : input.value.length;
		const start = input.selectionStart ?? 0;
		const end = input.selectionEnd ?? 0;
		const fixed = input.selectionDirection === 'backward' ? end : start;
		if (!shiftKey) input.setSelectionRange(to, to);
		else
			input.setSelectionRange(
				Math.min(fixed, to),
				Math.max(fixed, to),
				to < fixed ? 'backward' : 'forward'
			);
	} else return false;
	return true;
}

// ── Totals ───────────────────────────────────────────────────────────────

/**
 * What a group of rows shows for a column: the sum, or the two sums divided. A row with either side
 * of a rate blank is left out of both. Null when there is nothing to add up or to divide by.
 */
export function totalOf<T>({ total, accessor }: GridColumn<T>, rows: T[]): number | null {
	if (!total) return null;
	if (total === 'sum') {
		const { numbers, sum } = figuresOf(rows.map(accessor));
		return numbers ? sum : null;
	}
	let of = 0;
	let per = 0;
	for (const row of rows) {
		const a = total.of(row) ?? NaN;
		const b = total.per(row) ?? NaN;
		if (Number.isNaN(a) || Number.isNaN(b)) continue;
		of += a;
		per += b;
	}
	return per ? of / per : null;
}

// ── Column menu ──────────────────────────────────────────────────────────

/** Whether the column's menu offers sorting. */
export const isSortable = <T>(column: Pick<GridColumn<T>, 'sortable'>) => column.sortable !== false;

/** Whether the column's menu offers "Filter", and the filter chips let a filter switch to it. */
export const isFilterable = <T>(column: Pick<GridColumn<T>, 'filterable'>) =>
	column.filterable !== false;

// ── Loading on scroll ────────────────────────────────────────────────────

/** Rows from the end of the loaded rows at which the next page is asked for. */
export const END_THRESHOLD = 20;

/** Whether more rows remain past the ones loaded. A total not known yet means more may. */
export const hasMore = (loaded: number, total: number | null) => total === null || loaded < total;

/**
 * Whether to ask for the next page: the last row in view is within `threshold` of the last row
 * loaded, more remain, and no load is running. `last` is null before the rows are measured. The
 * first page is the caller's to load, so no rows asks for nothing.
 */
export function endReached(state: {
	last: number | null;
	loaded: number;
	total: number | null;
	loading: boolean;
	threshold?: number;
}) {
	const { last, loaded, total, loading, threshold = END_THRESHOLD } = state;
	if (loading || last === null || loaded === 0 || !hasMore(loaded, total)) return false;
	return last >= loaded - 1 - threshold;
}

/**
 * Whether the caller replaced the rows rather than adding to them: the first row is another one,
 * or there are fewer rows. The viewport then goes back to the top.
 */
export function listReplaced(
	before: { firstId: string | undefined; count: number },
	now: { firstId: string | undefined; count: number }
) {
	if (now.count < before.count) return true;
	return before.firstId !== undefined && now.firstId !== before.firstId;
}

// ── Footer and row count (record table) ──────────────────────────────────

/** A column that may narrow its footer choices with `aggregates` (the record table's columns do). */
type FooterColumn<T> = GridColumn<T> & { aggregate?: Aggregate; aggregates?: Aggregate[] };

/**
 * The footer choices for a column: its type's, narrowed to its `aggregates` when set ("none" stays,
 * so a figure can be cleared). An empty `aggregates` offers nothing: no menu.
 */
export function footerChoices<T>(column: FooterColumn<T>): Aggregate[] {
	const base = aggregatesFor(column);
	const allowed = column.aggregates;
	if (!allowed) return base;
	if (allowed.length === 0) return [];
	return base.filter((a) => a === 'none' || allowed.includes(a));
}

/**
 * The figure a column's footer shows: the reader's pick, else the column's `aggregate`, else a
 * count on the first column; "none" when that is not one of the column's choices.
 */
export function footerKind<T>(
	column: FooterColumn<T>,
	picked: Aggregate | undefined,
	first: boolean
): Aggregate {
	const kind = picked ?? column.aggregate ?? (first ? 'count' : 'none');
	return footerChoices(column).includes(kind) ? kind : 'none';
}

/** A footer cell: the figure it shows and the choices its menu offers (none: no menu). */
export type FooterCell = { kind: Aggregate; figure: string; options: Aggregate[] };

/**
 * What a column's footer shows. In server mode a figure over the loaded rows would be wrong, so
 * only the title column offers one, the count, and it reads the whole list's `total` (nothing
 * while that is not known). It keeps no menu when its `aggregates` leaves out the count.
 */
export function footerCell<T>(
	column: FooterColumn<T>,
	rows: T[],
	picked: Aggregate | undefined,
	first: boolean,
	remote?: { total: number | null }
): FooterCell {
	if (!remote) {
		const kind = footerKind(column, picked, first);
		return { kind, figure: aggregate(column, rows, kind), options: footerChoices(column) };
	}
	if (!first || !footerChoices(column).includes('count'))
		return { kind: 'none', figure: '', options: [] };
	return {
		kind: 'count',
		figure: remote.total === null ? '' : number.format(remote.total),
		options: ['count']
	};
}

/**
 * The toolbar's row count. Client mode: the rows that show of the rows given. Server mode: the
 * list's `total` of `all` when known; while `total` is not known, the rows loaded so far with a "+".
 */
export function rowCountLabel(
	shown: number,
	given: number,
	remote?: { total: number | null; all?: number | null }
): string {
	const noun = (n: number) => (n === 1 ? 'row' : 'rows');
	if (!remote) return `${shown}/${given} ${noun(given)}`;
	const { total, all } = remote;
	if (total === null) return given ? `${number.format(given)}+ rows` : 'Loading rows';
	if (all === undefined || all === null) return `${number.format(total)} ${noun(total)}`;
	return `${number.format(total)}/${number.format(all)} ${noun(all)}`;
}
