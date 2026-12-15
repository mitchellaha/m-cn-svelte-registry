import type { ComponentProps } from 'svelte';
import Cell from './cell.svelte';
import CellEditor from './cell-editor.svelte';
import CellPicker from './cell-picker.svelte';
import Chip from './chip.svelte';
import ColumnHeader, { type HeaderAction } from './column-header.svelte';
import ColumnResizer from './column-resizer.svelte';
import FacetList from './facet-list.svelte';
import FilterChips from './filter-chips.svelte';
import FilterEditor from './filter-editor.svelte';
import FilterPopup from './filter-popup.svelte';
import OptionPicker from './option-picker.svelte';
import AddButton from './add-button.svelte';
import ExportButton from './export-button.svelte';
import Filters from './filters.svelte';
import GroupMenu from './group-menu.svelte';
import GroupNav from './group-nav.svelte';
import Root from './root.svelte';
import RowMenuItems from './row-menu-items.svelte';
import SelectionBar from './selection-bar.svelte';
import Status from './status.svelte';
import Table from './table.svelte';
import Toolbar from './toolbar.svelte';
import UndoRedo from './undo-redo.svelte';
import ViewMenu from './view-menu.svelte';
import DensitySelect from './density-select.svelte';
import DepthMenu from './depth-menu.svelte';
import DisplayMenu from './display-menu.svelte';
import Pagination from './pagination.svelte';
import Panel from './panel.svelte';
import RowToggle from './row-toggle.svelte';
import Search from './search.svelte';
import Viewport from './viewport.svelte';

export {
	DENSITY_ITEMS,
	GRID_ROW_CLASS,
	ROW_HEIGHT,
	GRID_TABLE_DEFAULTS,
	densityCellClass,
	pinnedExpanded,
	type Density
} from './data-grid.js';

export * from './logic.js';
export * from './types.js';
export {
	CellGrid,
	CellGridCell,
	CellGridColumn,
	createCellGridController,
	type CellGridController
} from './cell-grid.js';
export { createDragSelect, type DragSelectOptions } from './drag-select.js';
export { keepCellFocus } from './keep-focus.svelte.js';
export { createVirtualRows } from './virtual-rows.svelte.js';

export type { DisplayMenuColumn, DisplayMenuProps } from './display-menu.svelte';

export type { DataGridProps } from './root.svelte';
export type { TableProps as DataGridTableProps } from './table.svelte';
export {
	useDataGrid,
	type DataGridApi,
	type CellBlock,
	type CellEdit,
	type GridChange,
	type GridGroup,
	type GridLine
} from './state.svelte.js';

export type AddButtonProps = ComponentProps<typeof AddButton>;
export type ExportButtonProps = ComponentProps<typeof ExportButton>;
export type FiltersProps = ComponentProps<typeof Filters>;
export type GroupMenuProps = ComponentProps<typeof GroupMenu>;
export type GroupNavProps = ComponentProps<typeof GroupNav>;
export type RowMenuItemsProps = ComponentProps<typeof RowMenuItems>;
export type SelectionBarProps = ComponentProps<typeof SelectionBar>;
export type StatusProps = ComponentProps<typeof Status>;
export type ToolbarProps = ComponentProps<typeof Toolbar>;
export type UndoRedoProps = ComponentProps<typeof UndoRedo>;
export type ViewMenuProps = ComponentProps<typeof ViewMenu>;
export type DensitySelectProps = ComponentProps<typeof DensitySelect>;
export type DepthMenuProps = ComponentProps<typeof DepthMenu>;
export type PaginationProps = ComponentProps<typeof Pagination>;
export type PanelProps = ComponentProps<typeof Panel>;
export type RowToggleProps = ComponentProps<typeof RowToggle>;
export type SearchProps = ComponentProps<typeof Search>;
export type ViewportProps = ComponentProps<typeof Viewport>;

export {
	AddButton,
	ExportButton,
	Filters,
	GroupMenu,
	GroupNav,
	Root,
	RowMenuItems,
	SelectionBar,
	Status,
	Table,
	Toolbar,
	UndoRedo,
	ViewMenu,
	//
	Cell,
	CellEditor,
	CellPicker,
	Chip,
	ColumnHeader,
	type HeaderAction,
	ColumnResizer,
	FacetList,
	FilterChips,
	FilterEditor,
	FilterPopup,
	OptionPicker,
	DensitySelect,
	DepthMenu,
	DisplayMenu,
	Pagination,
	Panel,
	RowToggle,
	Search,
	Viewport,
	//
	AddButton as DataGridAddButton,
	ExportButton as DataGridExportButton,
	Filters as DataGridFilters,
	GroupMenu as DataGridGroupMenu,
	GroupNav as DataGridGroupNav,
	Root as DataGrid,
	RowMenuItems as DataGridRowMenuItems,
	SelectionBar as DataGridSelectionBar,
	Status as DataGridStatus,
	Table as DataGridTable,
	Toolbar as DataGridToolbar,
	UndoRedo as DataGridUndoRedo,
	ViewMenu as DataGridViewMenu,
	DensitySelect as DataGridDensitySelect,
	DepthMenu as DataGridDepthMenu,
	DisplayMenu as DataGridDisplayMenu,
	Pagination as DataGridPagination,
	Panel as DataGridPanel,
	RowToggle as DataGridRowToggle,
	Search as DataGridSearch,
	Viewport as DataGridViewport
};
