import type { ComponentProps } from 'svelte';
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
	GRID_TABLE_DEFAULTS,
	densityCellClass,
	pinnedExpanded,
	type Density
} from './data-grid.js';

export type { DisplayMenuColumn, DisplayMenuProps } from './display-menu.svelte';

export type DensitySelectProps = ComponentProps<typeof DensitySelect>;
export type DepthMenuProps = ComponentProps<typeof DepthMenu>;
export type PaginationProps = ComponentProps<typeof Pagination>;
export type PanelProps = ComponentProps<typeof Panel>;
export type RowToggleProps = ComponentProps<typeof RowToggle>;
export type SearchProps = ComponentProps<typeof Search>;
export type ViewportProps = ComponentProps<typeof Viewport>;

export {
	DensitySelect,
	DepthMenu,
	DisplayMenu,
	Pagination,
	Panel,
	RowToggle,
	Search,
	Viewport,
	//
	DensitySelect as DataGridDensitySelect,
	DepthMenu as DataGridDepthMenu,
	DisplayMenu as DataGridDisplayMenu,
	Pagination as DataGridPagination,
	Panel as DataGridPanel,
	RowToggle as DataGridRowToggle,
	Search as DataGridSearch,
	Viewport as DataGridViewport
};
