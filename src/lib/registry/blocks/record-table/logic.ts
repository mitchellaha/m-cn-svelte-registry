import type {
	Aggregate,
	CellValue,
	ColumnFilter,
	ColumnType,
	FilterOperator,
	InputKind,
	RecordColumn,
	SortState
} from './types.js';

export const isEmpty = (value: CellValue) => value === null || value === undefined || value === '';

export const columnWidth = <T>(column: RecordColumn<T>) => column.width ?? 150;

export const isNumeric = <T>(column: RecordColumn<T>) =>
	column.type === 'number' || column.type === 'currency';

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

function formatNumber<T>(column: RecordColumn<T>, value: number) {
	if (column.format) return column.format(value);
	if (column.type === 'currency') return currency(column.currency ?? 'USD').format(value);
	return number.format(value);
}

/** The option a value names, for its label and tone. */
export const optionOf = <T>(column: Pick<RecordColumn<T>, 'options'>, value: CellValue) =>
	column.options?.find((o) => o.value === value);

/** How a column with options shows one: an avatar and a name, or a tag. */
export const chipVariant = <T>(column: Pick<RecordColumn<T>, 'type'>) =>
	column.type === 'person' ? 'person' : 'tag';

/** The cell as text: what search matches, what copy puts on the clipboard. */
export function cellText<T>(column: RecordColumn<T>, row: T): string {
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

export function searchRows<T>(rows: T[], columns: RecordColumn<T>[], query: string) {
	const needle = query.trim().toLowerCase();
	if (!needle) return rows;
	return rows.filter((row) =>
		columns.some((column) => cellText(column, row).toLowerCase().includes(needle))
	);
}

const collator = new Intl.Collator(undefined, { numeric: true });

/** Empty cells sort last in both directions. */
export function sortRows<T>(rows: T[], columns: RecordColumn<T>[], sort: SortState) {
	const column = sort && columns.find((c) => c.id === sort.columnId);
	if (!sort || !column) return rows;
	const sign = sort.direction === 'asc' ? 1 : -1;
	return [...rows].sort((a, b) => {
		const x = column.accessor(a);
		const y = column.accessor(b);
		if (isEmpty(x) || isEmpty(y)) return Number(isEmpty(x)) - Number(isEmpty(y));
		if (typeof x === 'number' && typeof y === 'number') return (x - y) * sign;
		if (typeof x === 'boolean' && typeof y === 'boolean') return (Number(x) - Number(y)) * sign;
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

export const aggregatesFor = <T>(column: RecordColumn<T>) => (isNumeric(column) ? FIGURES : COUNTS);

export function aggregate<T>(column: RecordColumn<T>, rows: T[], kind: Aggregate): string {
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
export function parseEdit<T>(column: RecordColumn<T>, text: string): string | number | null {
	const trimmed = text.trim();
	if (!isNumeric(column)) return trimmed;
	if (!trimmed) return null;
	const parsed = Number(trimmed.replace(/[^0-9.eE+-]/g, ''));
	return Number.isNaN(parsed) ? null : parsed;
}

/** The text an editor starts with: the raw value, not the formatted one. */
export function editText<T>(column: RecordColumn<T>, row: T) {
	const value = column.accessor(row);
	return isEmpty(value) ? '' : String(value);
}

// ── Editing input ────────────────────────────────────────────────────────

/** Types a text editor opens for. Booleans toggle and columns with options open a picker. */
export const textEditable = (type: ColumnType) =>
	type === 'text' ||
	type === 'number' ||
	type === 'currency' ||
	type === 'domain' ||
	type === 'date';

export const inputKind = <T>(column: Pick<RecordColumn<T>, 'type' | 'inputType'>): InputKind =>
	column.inputType ??
	(column.type === 'domain'
		? 'url'
		: column.type === 'number' || column.type === 'currency'
			? 'decimal'
			: 'text');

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

// ── Filters ──────────────────────────────────────────────────────────────

export const OPERATOR_LABELS: Record<FilterOperator, string> = {
	contains: 'contains',
	notContains: 'does not contain',
	is: 'is',
	isNot: 'is not',
	gt: 'greater than',
	lt: 'less than',
	eq: 'equals',
	empty: 'is empty',
	notEmpty: 'is not empty',
	isTrue: 'is true',
	isFalse: 'is false'
};

export function operatorsFor(type: ColumnType): FilterOperator[] {
	if (type === 'boolean') return ['isTrue', 'isFalse'];
	if (type === 'number' || type === 'currency') return ['gt', 'lt', 'eq', 'empty', 'notEmpty'];
	if (type === 'tag' || type === 'person') return ['is', 'isNot', 'empty', 'notEmpty'];
	return ['contains', 'notContains', 'empty', 'notEmpty'];
}

/** Operators that take no value. */
export const VALUELESS = new Set<FilterOperator>(['empty', 'notEmpty', 'isTrue', 'isFalse']);

export const NUMERIC_OPERATORS = new Set<FilterOperator>(['gt', 'lt', 'eq']);

export const parseNumber = (text: string) => Number(text.replace(/[\s,]/g, ''));

export function matches<T>(row: T, column: RecordColumn<T>, filter: ColumnFilter) {
	const value = column.accessor(row);
	const blank = isEmpty(value);
	if (filter.operator === 'empty') return blank;
	if (filter.operator === 'notEmpty') return !blank;
	if (filter.operator === 'isTrue') return value === true;
	if (filter.operator === 'isFalse') return value !== true;
	const needle = filter.value.trim().toLowerCase();
	if (!needle) return true;
	if (NUMERIC_OPERATORS.has(filter.operator)) {
		const n = parseNumber(needle);
		if (Number.isNaN(n)) return true;
		if (typeof value !== 'number') return false;
		return filter.operator === 'gt'
			? value > n
			: filter.operator === 'lt'
				? value < n
				: value === n;
	}
	const text = blank ? '' : String(value).toLowerCase();
	if (filter.operator === 'is') return text === needle;
	if (filter.operator === 'isNot') return text !== needle;
	// Also what the cell shows: a date reads "Mar 1, 2027" but is stored as 2027-03-01.
	const found = text.includes(needle) || cellText(column, row).toLowerCase().includes(needle);
	return found !== (filter.operator === 'notContains');
}

/** A filter that still waits for its value does not narrow the rows. */
export function filterRows<T>(rows: T[], columns: RecordColumn<T>[], filters: ColumnFilter[]) {
	const live = filters.flatMap((filter) => {
		const column = columns.find((c) => c.id === filter.columnId);
		return column && (VALUELESS.has(filter.operator) || filter.value.trim())
			? [{ filter, column }]
			: [];
	});
	if (!live.length) return rows;
	return rows.filter((row) => live.every(({ filter, column }) => matches(row, column, filter)));
}

/** The value as a filter chip shows it: an option's label for a column with options. */
export const filterValueLabel = <T>(column: RecordColumn<T>, value: string) =>
	optionOf(column, value)?.label ?? value;
