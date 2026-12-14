import type {
	Aggregate,
	CellValue,
	ColumnFilter,
	ColumnType,
	FilterOperator,
	InputKind,
	GridColumn,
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

export const isNumeric = <T>(column: Pick<GridColumn<T>, 'type'>) =>
	column.type === 'number' || column.type === 'currency' || column.type === 'percent';

const percent = new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 1 });
/** A share as the percent people type and read: 0.4266 is 42.7. */
const asPercent = (share: number) => Math.round(share * 1000) / 10;
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
// A fixed zone, so prerendered HTML and the browser print the same day.
const date = new Intl.DateTimeFormat('en-US', {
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
	return optionOf(column, value)?.label ?? String(value);
}

export function searchRows<T>(rows: T[], columns: GridColumn<T>[], query: string) {
	const needle = query.trim().toLowerCase();
	if (!needle) return rows;
	return rows.filter((row) =>
		columns.some((column) => cellText(column, row).toLowerCase().includes(needle))
	);
}

const collator = new Intl.Collator(undefined, { numeric: true });

/** Empty cells sort last in both directions. */
export function sortRows<T>(rows: T[], columns: GridColumn<T>[], sort: SortState) {
	const column = sort && columns.find((c) => c.id === sort.columnId);
	if (!sort || !column) return rows;
	const sign = sort.direction === 'asc' ? 1 : -1;
	return [...rows].sort((a, b) => {
		const x = column.accessor(a);
		const y = column.accessor(b);
		if (isEmpty(x) || isEmpty(y)) return Number(isEmpty(x)) - Number(isEmpty(y));
		if (typeof x === 'number' && typeof y === 'number') return (x - y) * sign;
		if (typeof x === 'boolean' && typeof y === 'boolean') return (Number(x) - Number(y)) * sign;
		if (column.type === 'date') {
			const from = Date.parse(String(x));
			const to = Date.parse(String(y));
			if (!Number.isNaN(from) && !Number.isNaN(to)) return (from - to) * sign;
		}
		return collator.compare(String(x), String(y)) * sign;
	});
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

export function aggregate<T>(column: GridColumn<T>, rows: T[], kind: Aggregate): string {
	if (kind === 'none') return '';
	if (kind === 'count') return number.format(rows.length);
	let filled = 0;
	let numbers = 0;
	let sum = 0;
	let min = Infinity;
	let max = -Infinity;
	for (const row of rows) {
		const value = column.accessor(row);
		if (isEmpty(value)) continue;
		filled++;
		if (typeof value !== 'number') continue;
		numbers++;
		sum += value;
		if (value < min) min = value;
		if (value > max) max = value;
	}
	if (kind === 'filled') return number.format(filled);
	if (kind === 'empty') return number.format(rows.length - filled);
	if (kind === 'percentFilled')
		return rows.length ? `${Math.round((filled / rows.length) * 100)}%` : '0%';
	if (!numbers) return '';
	const result = kind === 'sum' ? sum : kind === 'avg' ? sum / numbers : kind === 'min' ? min : max;
	return formatNumber(column, result);
}

/** What an edit hands back: a number for numeric columns (null when cleared or not a number). */
export function parseEdit<T>(column: GridColumn<T>, text: string): string | number | null {
	const trimmed = text.trim();
	if (!isNumeric(column)) return trimmed;
	// Letters alone would be stripped to nothing, which Number() reads as 0.
	if (!/\d/.test(trimmed)) return null;
	const parsed = Number(trimmed.replace(/[^0-9.eE+-]/g, ''));
	if (Number.isNaN(parsed)) return null;
	return column.type === 'percent' ? parsed / 100 : parsed;
}

/** The text an editor starts with: the raw value, not the formatted one. */
export function editText<T>(column: GridColumn<T>, row: T) {
	const value = column.accessor(row);
	if (column.type === 'percent' && typeof value === 'number') return String(asPercent(value));
	return isEmpty(value) ? '' : String(value);
}

// ── Editing input ────────────────────────────────────────────────────────

/** Types a text editor opens for. Booleans toggle, dates open a calendar and columns with options a picker. */
export const textEditable = (type: ColumnType) =>
	type === 'text' ||
	type === 'number' ||
	type === 'currency' ||
	type === 'percent' ||
	type === 'domain';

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
export type Facet = { value: string; label: string; count: number; tone?: TagTone };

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

export function matches<T>(row: T, column: GridColumn<T>, filter: ColumnFilter) {
	const raw = column.accessor(row);
	// A percent is filtered by the number people read: 42 for 42%.
	const value = column.type === 'percent' && typeof raw === 'number' ? asPercent(raw) : raw;
	const blank = isEmpty(value);
	if (filter.operator === 'empty') return blank;
	if (filter.operator === 'notEmpty') return !blank;
	if (filter.operator === 'isTrue') return value === true;
	if (filter.operator === 'isFalse') return value !== true;
	if (LIST_OPERATORS.has(filter.operator)) {
		const picked = listOf(filter.value).map((v) => v.toLowerCase());
		if (!picked.length) return true;
		const held = cellValues(column, row).some((v) => picked.includes(v));
		return filter.operator === 'anyOf' ? held : !held;
	}
	const needle = filter.value.trim().toLowerCase();
	if (!needle) return true;
	if (filter.operator === 'range') {
		const { min, max } = rangeOf(needle);
		if (min === undefined && max === undefined) return true;
		if (typeof value !== 'number') return false;
		return (min === undefined || value >= min) && (max === undefined || value <= max);
	}
	if (NUMERIC_OPERATORS.has(filter.operator)) {
		const n = parseNumber(needle);
		if (Number.isNaN(n)) return true;
		if (typeof value !== 'number') return false;
		if (filter.operator === 'gt') return value > n;
		if (filter.operator === 'lt') return value < n;
		if (filter.operator === 'gte') return value >= n;
		if (filter.operator === 'lte') return value <= n;
		return value === n;
	}
	const text = blank ? '' : String(value).toLowerCase();
	if (filter.operator === 'is') return cellValues(column, row).includes(needle) || text === needle;
	if (filter.operator === 'isNot')
		return !cellValues(column, row).includes(needle) && text !== needle;
	// Also what the cell shows: a date reads "Mar 1, 2027" but is stored as 2027-03-01.
	const found = text.includes(needle) || cellText(column, row).toLowerCase().includes(needle);
	return found !== (filter.operator === 'notContains');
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
	const live = filters.flatMap((filter) => {
		const column = columns.find((c) => c.id === filter.columnId);
		if (!column) return [];
		if (DATE_OPERATORS.has(filter.operator)) {
			const bounds = dateBounds(filter.operator, filter.value);
			if (!bounds) return [];
			return [
				(row: T) => {
					const day = dayOf(column.accessor(row));
					return !!day && (!bounds.from || day >= bounds.from) && (!bounds.to || day <= bounds.to);
				}
			];
		}
		return isLive(filter) ? [(row: T) => matches(row, column, filter)] : [];
	});
	if (!live.length) return rows;
	return rows.filter((row) => live.every((test) => test(row)));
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
		const names = listOf(value).map((v) => optionOf(column, v)?.label ?? v);
		return names.length > 2
			? `${names.slice(0, 2).join(', ')} +${names.length - 2}`
			: names.join(', ');
	}
	if (isNumeric(column)) {
		if (value.includes('..')) {
			const { min, max } = rangeOf(value);
			const show = shown;
			if (min !== undefined && max !== undefined) return `${show(min)} and ${show(max)}`;
			if (min !== undefined) return show(min);
			if (max !== undefined) return show(max);
			return '';
		}
		const n = parseNumber(value);
		return Number.isNaN(n) ? value : shown(n);
	}
	return optionOf(column, value)?.label ?? value;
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

/** What a group of rows shows for a column: the sum, or the two sums divided. Null without a `total`, or when there is nothing to divide by. */
export function totalOf<T>(column: GridColumn<T>, rows: T[]): number | null {
	const { total } = column;
	if (!total) return null;
	if (total === 'sum')
		return rows.reduce((sum, row) => sum + (Number(column.accessor(row)) || 0), 0);
	let of = 0;
	let per = 0;
	for (const row of rows) {
		of += total.of(row) ?? 0;
		per += total.per(row) ?? 0;
	}
	return per ? of / per : null;
}
