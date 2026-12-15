// The column, filter and view types are the Data Grid's. They keep their names here.
import type { Aggregate, GridColumn } from '$lib/registry/ui/data-grid/index.js';

export type {
	Aggregate,
	CellRef,
	CellValue,
	ColumnFilter,
	ColumnOption,
	ColumnType,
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
	/** The footer figure this column starts with. The user can change it from the footer. */
	aggregate?: Aggregate;
};

/** A saving dot or a saved check mark per cell, by `rowId:columnId`. */
export type CellStatus = Record<string, 'saving' | 'saved' | undefined>;

/** The cell a right-click was on, and the rows the menu is for: every ticked one when it is one of them. */
export type RowMenuTarget = { rowId: string; rowIds: string[]; columnId: string | null };

export type RecordTableData<T> = {
	rows: T[];
	columns: RecordColumn<T>[];
};
