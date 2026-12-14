// The column, filter and view types are the Data Grid's. They keep their names here.
import type { GridColumn } from '$lib/registry/ui/data-grid/index.js';

export type {
	Aggregate,
	CellRef,
	CellStatus,
	CellValue,
	ColumnFilter,
	ColumnOption,
	ColumnType,
	FilterOperator,
	GridColumn as RecordColumn,
	GridView as RecordView,
	InputKind,
	RowMenuTarget,
	SortState,
	TagTone
} from '$lib/registry/ui/data-grid/index.js';

export type RecordTableData<T> = {
	rows: T[];
	columns: GridColumn<T>[];
};
