import Density from '../demos/data-grid/density.svelte';
import DepthMenu from '../demos/data-grid/depth-menu.svelte';
import DisplayMenu from '../demos/data-grid/display-menu.svelte';
import Pagination from '../demos/data-grid/pagination.svelte';
import RowToggle from '../demos/data-grid/row-toggle.svelte';
import Search from '../demos/data-grid/search.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/data-grid';

const docs: ItemDocs = {
	lead: 'Shared parts for building a data grid: panel, search, row toggle, menus, pager and helpers. Bring your own table.',
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import * as Table from '#lib/components/ui/table/index.js';
  import * as DataGrid from '#lib/components/ui/data-grid/index.js';

  let search = $state('');
  let density = $state<DataGrid.Density>('comfortable');
</script>

<DataGrid.Panel class="flex flex-col gap-3">
  <div class="flex items-center justify-between gap-2">
    <DataGrid.Search bind:value={search} />
    <DataGrid.DensitySelect bind:value={density} />
  </div>
  <DataGrid.Viewport>
    <Table.Root>
      <!-- Your rows. Pad cells with DataGrid.densityCellClass(density). -->
    </Table.Root>
  </DataGrid.Viewport>
</DataGrid.Panel>`
		}
	],
	features: [
		{
			title: 'Frame',
			items: [
				'`Panel` is the bordered box for the toolbar and the table',
				'`Viewport` is the bordered box around the table, which scrolls sideways inside it'
			]
		},
		{
			title: 'Toolbar parts',
			items: [
				'`Search` is an input group with a search icon and an optional end slot',
				'`DensitySelect` picks comfortable or compact',
				'`DisplayMenu` is one popover with density, an optional switch and optional column chips',
				'`DepthMenu` is an expand-all button with a jump-to-depth menu'
			]
		},
		{
			title: 'Rows',
			items: [
				"`RowToggle` is the expand button for a row's first cell, driven by plain props",
				'`Pagination` holds no state: you pass the page and handle the changes',
				'`Pagination` shows a window of page numbers with gaps'
			]
		},
		{
			title: 'Helpers',
			items: [
				'`densityCellClass` gives cell padding for a density',
				'`GRID_ROW_CLASS` stops a row holding a `RowToggle` from taking the open-row shading',
				'`GRID_TABLE_DEFAULTS` turns off TanStack Table state resets; spread it into `createTable`',
				'`pinnedExpanded` returns `true` while a search is set, so every match shows'
			]
		}
	],
	examples: [
		{
			id: 'search',
			title: 'Search',
			description: '`Search` binds `value`. Filter your rows with it.',
			component: Search,
			file: `${DIR}/search.svelte`
		},
		{
			id: 'density',
			title: 'Density',
			description:
				'`DensitySelect` binds a `Density`. `densityCellClass` turns it into cell padding.',
			component: Density,
			file: `${DIR}/density.svelte`
		},
		{
			id: 'display-menu',
			title: 'Display menu',
			description:
				'Pass `detailLabel` for a switch and `columns` for column chips. Without them those parts are left out.',
			component: DisplayMenu,
			file: `${DIR}/display-menu.svelte`
		},
		{
			id: 'depth-menu',
			title: 'Depth menu',
			description:
				'You give `DepthMenu` the `level` and apply `onLevelChange` to your own expand state.',
			component: DepthMenu,
			file: `${DIR}/depth-menu.svelte`
		},
		{
			id: 'row-toggle',
			title: 'Row toggle',
			description:
				'`RowToggle` inside a table row, with `Viewport` and `GRID_ROW_CLASS`. You own the expanded state.',
			component: RowToggle,
			file: `${DIR}/row-toggle.svelte`
		},
		{
			id: 'pagination',
			title: 'Pagination',
			description:
				'`Pagination` reads `pageIndex`, `pageSize` and `rowCount`. Page numbers start at 0.',
			component: Pagination,
			file: `${DIR}/pagination.svelte`
		}
	],
	api: [
		{
			title: 'Panel and Viewport',
			description: 'Both take the attributes of a `div`, plus `ref` (bindable) and `children`.',
			rows: [
				{ name: 'class', type: 'string', description: 'Merged with the base classes.' },
				{
					name: 'ref',
					type: 'HTMLDivElement | null',
					default: 'null',
					description: 'The element. Bindable.'
				}
			]
		},
		{
			title: 'Search',
			rows: [
				{ name: 'value', type: 'string', default: "''", description: 'Search text. Bindable.' },
				{ name: 'class', type: 'string', description: 'Added to the box around the input.' },
				{
					name: 'ref',
					type: 'HTMLInputElement | null',
					default: 'null',
					description: 'The input, for focusing it from a shortcut. Bindable.'
				},
				{
					name: 'placeholder',
					type: 'string',
					default: "'Search...'",
					description: 'Placeholder text.'
				},
				{
					name: 'children',
					type: 'Snippet',
					description: 'Shown at the end of the box, such as a `Kbd` hint.'
				},
				{
					name: 'id, name, aria-label, autocomplete, disabled, ...',
					type: 'input attributes',
					description: 'Any other attribute of an `input` goes to the input.'
				}
			]
		},
		{
			title: 'RowToggle',
			description: 'Also takes the props of `Button`, except `href` and `children`.',
			rows: [
				{
					name: 'expanded',
					type: 'boolean',
					description: 'Sets `aria-expanded` and turns the chevron.'
				},
				{ name: 'label', type: 'string', description: 'Accessible name, such as "Collapse Cash".' }
			]
		},
		{
			title: 'DensitySelect',
			description:
				'Also takes a bindable `ref` and the attributes of `Select.Trigger`, both on the trigger.',
			rows: [
				{
					name: 'value',
					type: "'comfortable' | 'compact'",
					default: "'comfortable'",
					description: 'Bindable.'
				},
				{
					name: 'id',
					type: 'string',
					description: 'Set when a label points at the trigger; otherwise the trigger names itself.'
				},
				{
					name: 'align',
					type: "'start' | 'center' | 'end'",
					default: "'start'",
					description: 'Where the menu aligns to the trigger.'
				},
				{ name: 'class', type: 'string', description: 'Added to the trigger.' }
			]
		},
		{
			title: 'DisplayMenu',
			description:
				'`class`, a bindable `ref` and the attributes of a `button` go to the default trigger, and are ignored when you pass your own `trigger`.',
			rows: [
				{
					name: 'density',
					type: "'comfortable' | 'compact'",
					default: "'comfortable'",
					description: 'Bindable.'
				},
				{
					name: 'detailLabel',
					type: 'string',
					description:
						'Names a switch under the density, such as "Row detail". Without it there is no switch.'
				},
				{
					name: 'detail',
					type: 'boolean',
					default: 'false',
					description: 'The switch state. Bindable.'
				},
				{
					name: 'columns',
					type: 'DisplayMenuColumn[]',
					description:
						'Columns the user may show or hide, as `{ id, label }` chips. Without it there are no chips.'
				},
				{
					name: 'visible',
					type: 'string[]',
					default: '[]',
					description: 'Ids of the columns that show. Bindable.'
				},
				{
					name: 'label',
					type: 'string',
					default: "'Display'",
					description: 'Text of the default button.'
				},
				{
					name: 'trigger',
					type: 'Snippet<[props]>',
					description: 'Your own button in place of the default one. Spread `props` onto it.'
				},
				{
					name: 'children',
					type: 'Snippet',
					description: 'Your own fields, under the density and the switch.'
				}
			]
		},
		{
			title: 'DepthMenu',
			description:
				'Also takes a bindable `ref` and the attributes of a `div`, on the button group.',
			rows: [
				{
					name: 'levelCount',
					type: 'number',
					description: 'Levels in the tree. Level 1 is the top rows only; the last shows every row.'
				},
				{
					name: 'level',
					type: 'number',
					description: 'The level the expand state matches, or 0 when rows were opened by hand.'
				},
				{
					name: 'onLevelChange',
					type: '(level: number) => void',
					description: 'A level was picked or Expand All or Collapse All was pressed.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Disables both buttons.'
				},
				{ name: 'class', type: 'string', description: 'Added to the button group.' }
			]
		},
		{
			title: 'Pagination',
			description:
				'Also takes a bindable `ref` and the attributes of a `div`. It is a navigation landmark labeled "Pagination"; pass `aria-label` to rename it. A `pageIndex` past the last page shows the last page.',
			rows: [
				{ name: 'pageIndex', type: 'number', description: 'The current page, starting at 0.' },
				{ name: 'pageSize', type: 'number', description: 'Rows per page.' },
				{ name: 'rowCount', type: 'number', description: 'Rows across all pages.' },
				{
					name: 'pageSizes',
					type: 'number[]',
					default: '[25, 50, 100]',
					description: 'Choices in the rows-per-page menu.'
				},
				{
					name: 'onPageChange',
					type: '(pageIndex: number) => void',
					description: 'A page was picked.'
				},
				{
					name: 'onPageSizeChange',
					type: '(pageSize: number) => void',
					description: 'A size was picked. Without it the rows-per-page menu is left out.'
				},
				{ name: 'class', type: 'string', description: 'Added to the wrapper.' }
			]
		},
		{
			title: 'Helpers',
			rows: [
				{
					name: 'densityCellClass',
					type: '(density: Density) => string',
					description: 'Padding for a body or footer cell.'
				},
				{
					name: 'pinnedExpanded',
					type: '(query: string, expanded: T) => T | true',
					description: 'Returns `true` while `query` is set, otherwise your expand state.'
				},
				{
					name: 'GRID_ROW_CLASS',
					type: 'string',
					description: 'A row class for rows that hold a `RowToggle`.'
				},
				{
					name: 'GRID_TABLE_DEFAULTS',
					type: '{ autoResetAll: false }',
					description: 'Spread into `createTable` from `@tanstack/svelte-table`.'
				},
				{
					name: 'DENSITY_ITEMS',
					type: '{ value: Density; label: string }[]',
					description: 'The two density choices.'
				}
			]
		}
	]
};

export default docs;
