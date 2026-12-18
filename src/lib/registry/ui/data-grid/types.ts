import type { Component, Snippet } from 'svelte';
import type { Density } from './data-grid.js';

export type ColumnType =
	'text' | 'number' | 'currency' | 'percent' | 'domain' | 'tag' | 'person' | 'date' | 'boolean';

export type Aggregate =
	'none' | 'count' | 'filled' | 'empty' | 'percentFilled' | 'sum' | 'avg' | 'min' | 'max';

export type CellValue = string | number | boolean | null | undefined;

export type TagTone = 'neutral' | 'red' | 'amber' | 'emerald' | 'sky' | 'violet';

export type ColumnOption = { value: string; label?: string; tone?: TagTone };

export type GridColumn<T> = {
	id: string;
	header: string;
	type: ColumnType;
	accessor: (row: T) => CellValue;
	/** Shown before the header text and in menus. */
	icon?: Component<{ class?: string }>;
	/** Pixels. Defaults to 150. The user can drag it wider or narrower (see `widths`). */
	width?: number;
	/** Pixels: the narrowest the user can drag it. Defaults to 60. */
	minWidth?: number;
	/**
	 * Filter by picking from the values the column holds: a checkbox list with a count per value.
	 * Tag and person columns always do; set it on a text column with a short list of values (a
	 * tool name, a team). Leave it off for free text, which keeps "contains".
	 */
	facet?: boolean;
	/**
	 * The separate values of a cell that holds several (orgs, roles, tags), so a filter can pick
	 * each one: "is any of" matches a row holding at least one picked value. Implies `facet`.
	 */
	values?: (row: T) => string[];
	/** Defaults to true. False leaves the sort items out of the column menu. */
	sortable?: boolean;
	/** Defaults to true. False leaves "Filter" out of the column menu and the column out of the filter chips' column list. */
	filterable?: boolean;
	/** A click, Enter, F2 or typing opens the cell. A boolean toggles; a column with `options` opens a picker. */
	editable?: boolean;
	/** The keyboard a phone shows while editing. Defaults by type. */
	inputType?: InputKind;
	/** A small square in front of the value, like a logo: return an image URL, or nothing for the first letter. */
	avatar?: (row: T) => string | null | undefined;
	/** Muted text shown while the cell is empty. */
	placeholder?: string;
	/** Your own cell content, in place of the one drawn by `type`. */
	cell?: Snippet<[T]>;
	/** Sits after the header button, like a run button. */
	headerAddon?: Snippet;
	/** Extra items at the end of the column menu. Use `DropdownMenu.Item`. */
	menuItems?: Snippet;
	/** Choices of a tag or person column, with the dot color of each tag. */
	options?: ColumnOption[];
	/** Formats numbers in cells and in the footer. Defaults by type. */
	format?: (value: number) => string;
	/** ISO 4217 code of a currency column. Defaults to USD. */
	currency?: string;
	/** The header band it sits under. Neighbors with the same one share it. */
	band?: string;
	/** Rows can be sectioned by this column. */
	groupable?: boolean;
	/** What a section and the last line show for it. */
	total?: ColumnTotal<T>;
	/** A few words for a section, where there is no figure to add up. */
	summary?: (rows: T[]) => string;
	/**
	 * The row with a new value for this column. Defaults to setting the key named by `id`.
	 * Use it when the value lives elsewhere in the row, or brings others with it.
	 */
	write?: (row: T, value: CellValue) => T;
};

/**
 * `sum` adds the rows up. A rate divides two sums (profit over sales): the average of the rows'
 * rates would be wrong, because a small row would count as much as a large one.
 */
export type ColumnTotal<T> =
	'sum' | { of: (row: T) => number | null; per: (row: T) => number | null };

/** What a column in TanStack's names keeps for the grid: every `GridColumn` setting but the three it names itself. */
export type GridColumnMeta<T> = Partial<Omit<GridColumn<T>, 'id' | 'header' | 'accessor'>>;

/**
 * A column written with TanStack Table's names: `accessorKey` or `accessorFn`, `header`, and the
 * grid's own settings in `meta`. `header` is text here, not a render function.
 */
export type GridColumnDef<T> = {
	/** Defaults to `accessorKey`. */
	id?: string;
	/** The key of the row that holds the value. An edit writes to it. */
	accessorKey?: keyof T & string;
	accessorFn?: (row: T) => CellValue;
	/** Defaults to the id. */
	header?: string;
	/** `type` defaults to text. */
	meta?: GridColumnMeta<T>;
};

/** A value of a column's filter list, from a server. Leave `count` out and none shows. */
export type FacetOption = { value: string; label?: string; count?: number };

export type SortState = { columnId: string; direction: 'asc' | 'desc' } | null;

export type InputKind = 'text' | 'email' | 'tel' | 'url' | 'numeric' | 'decimal';

export type FilterOperator =
	| 'contains'
	| 'notContains'
	| 'is'
	| 'isNot'
	| 'anyOf'
	| 'noneOf'
	| 'gt'
	| 'lt'
	| 'gte'
	| 'lte'
	| 'eq'
	| 'range'
	| 'on'
	| 'before'
	| 'after'
	| 'between'
	| 'within'
	| 'empty'
	| 'notEmpty'
	| 'isTrue'
	| 'isFalse';

export type ColumnFilter = {
	id: string;
	columnId: string;
	operator: FilterOperator;
	/**
	 * Text, a number as text, or an option's value. For `anyOf` and `noneOf`: a JSON list of
	 * values (`["won","lost"]`). For `range`: two numbers, either side may be blank (`100..500`,
	 * `100..`). For the date operators: a day (`2027-03-01`), two days for `between`
	 * (`2027-03-01..2027-03-31`), or a `within` period such as `next-30`.
	 */
	value: string;
};

export type CellRef = { rowId: string; columnId: string };

/** A named way to look at the rows. Picking one sets sort, filters and columns, and the density if it names one. The search text stays. */
export type GridView = {
	id: string;
	name: string;
	sort?: SortState;
	filters?: ColumnFilter[];
	hidden?: string[];
	order?: string[];
	density?: Density;
	/** Ids of the columns the rows are sectioned by, outermost first. */
	grouping?: string[];
	/** How deep the sections open. 1 is the outermost only. Unset, all are open. */
	level?: number;
	/** Order the sections by the sorted figure too. */
	sortGroups?: boolean;
};
