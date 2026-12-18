// The column, filter and view types are the Data Grid's. They keep their names here.
import type { Aggregate, FacetOption, GridColumn } from '$lib/registry/ui/data-grid/index.js';

export type {
	Aggregate,
	CellRef,
	CellValue,
	ColumnFilter,
	ColumnOption,
	ColumnType,
	FacetOption,
	FilterOperator,
	GridView as RecordView,
	InputKind,
	SortState,
	TagTone
} from '$lib/registry/ui/data-grid/index.js';

export type RecordColumn<T> = Omit<
	GridColumn<T>,
	'band' | 'groupable' | 'total' | 'summary' | 'write'
> & {
	/**
	 * Takes the width left over when the columns are narrower than the table, so no blank space
	 * shows at the right. Give it to the column with long, varying text (a description, a list of
	 * tags). The first such column that shows grows; once the user resizes it, it keeps that width.
	 */
	grow?: boolean;
	/** Lists the column under this heading in the Columns popover, after the columns with none. */
	group?: string;
	/** The footer figure this column starts with. The user can change it from the footer. */
	aggregate?: Aggregate;
	/**
	 * The figures the footer menu offers for this column, out of those its type allows ("none" is
	 * always offered with them). Omitted: all of them. An empty list: no footer menu and no figure.
	 */
	aggregates?: Aggregate[];
	/**
	 * The column's values are on their way (a column just added to a server list): its cells show a
	 * bar the size of a value in place of one. The bar shows after 300ms, so a fast load never
	 * flashes it.
	 */
	pending?: boolean;
};

/** A saving dot or a saved check mark per cell, by `rowId:columnId`. */
export type CellStatus = Record<string, 'saving' | 'saved' | undefined>;

/** The cell a right-click was on, and the rows the menu is for: every ticked one when it is one of them. */
export type RowMenuTarget = { rowId: string; rowIds: string[]; columnId: string | null };

export type RecordTableData<T> = {
	rows: T[];
	columns: RecordColumn<T>[];
};

/**
 * Server mode: you hold only the rows loaded so far of a list the server searched, filtered and
 * sorted. The table does none of those three; it reports what the reader asked for through
 * `query`, `filters` and `sort`, and you load rows to match. You load the first page; when you
 * replace the rows (a new first row, or fewer rows), the table scrolls back to the top.
 */
export type RecordRemote = {
	/** Rows in the whole list as searched and filtered. Null while not known yet. */
	total: number | null;
	/** Rows in the list before search and filters, when you know it (the toolbar's "x of y"). */
	all?: number | null;
	/**
	 * A new list (the first page, or a new sort, filter or search) is on its way. The rows on screen
	 * stay, dimmed after 300ms; with none yet, placeholder rows show under the header.
	 */
	loading?: boolean;
	/** The next page is on its way. A "Loading more" row shows under the last row. */
	loadingMore?: boolean;
	/**
	 * Called when the reader scrolls near the last loaded row while more remain (`total` null, or
	 * more than the rows loaded). Append the next page to `data.rows`. Not called while `loading` or
	 * `loadingMore` is true; called again after a load if the end still shows. A load that adds no
	 * rows is not asked again until the reader scrolls. Return false when you cannot load now: the
	 * table asks again on its next change instead of waiting for a scroll.
	 */
	onEnd?: () => boolean | void | Promise<void>;
	/**
	 * Names the list the rows on screen belong to (its search, filters and sort): when it changes,
	 * the table scrolls back to the top. Null while the rows on screen are still the last list's.
	 * Absent: a new first row, or fewer rows, counts as a new list.
	 */
	list?: string | null;
	/**
	 * The values a column's filter lists, with a count each, asked when its filter opens on a list.
	 * Leaving that column's own filter out of the counts is yours to do. Absent: the list is built
	 * from the loaded rows.
	 */
	facets?: (columnId: string) => Promise<FacetOption[]>;
	/** Export was pressed. Takes the place of the CSV of the loaded rows: export the whole list. */
	onExport?: () => void;
};
