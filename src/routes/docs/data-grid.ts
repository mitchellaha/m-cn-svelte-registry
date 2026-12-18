import ColumnDefs from '../demos/data-grid/column-defs.svelte';
import Editing from '../demos/data-grid/editing.svelte';
import Links from '../demos/data-grid/links.svelte';
import OwnTable from '../demos/data-grid/own-table.svelte';
import Saving from '../demos/data-grid/saving.svelte';
import Sections from '../demos/data-grid/sections.svelte';
import Remote from '../demos/data-grid/remote.svelte';
import Density from '../demos/data-grid/density.svelte';
import DepthMenu from '../demos/data-grid/depth-menu.svelte';
import DisplayMenu from '../demos/data-grid/display-menu.svelte';
import Pagination from '../demos/data-grid/pagination.svelte';
import RowToggle from '../demos/data-grid/row-toggle.svelte';
import Search from '../demos/data-grid/search.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/data-grid';

const docs: ItemDocs = {
	lead: 'A data grid built from parts: editable rows under section totals, with views, filters, undo and bulk edits. Keep the parts you need.',
	setup: [
		{
			text: 'Arrow keys, the cell block, column reorder and row virtualization come from UI SDK (beta, pinned). Add its layer as the first line of your stylesheet. Only `Root` and `Table` need it.',
			snippet: { lang: 'css', file: 'src/app.css', code: '@layer ui-sdk;\n@import "tailwindcss";' }
		}
	],
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import * as DataGrid from '#lib/components/ui/data-grid/index.js';

  type Store = { id: string; name: string; region: string; sales: number };

  let stores = $state.raw<Store[]>([]);

  const columns: DataGrid.GridColumn<Store>[] = [
    { id: 'name', header: 'Store', type: 'text', accessor: (s) => s.name, editable: true },
    { id: 'region', header: 'Region', type: 'text', accessor: (s) => s.region, groupable: true },
    { id: 'sales', header: 'Sales', type: 'currency', accessor: (s) => s.sales, editable: true, total: 'sum' }
  ];
</script>

<DataGrid.Root bind:rows={stores} {columns} grouping={['region']} class="h-160">
  {#snippet children(grid)}
    <DataGrid.Toolbar>
      <DataGrid.GroupMenu />
      <DataGrid.Search bind:value={grid.query} />
      <DataGrid.Status />
      <DataGrid.UndoRedo />
    </DataGrid.Toolbar>
    <DataGrid.Filters />
    <DataGrid.Table aria-label="Stores" />
    <DataGrid.SelectionBar />
  {/snippet}
</DataGrid.Root>`
		}
	],
	features: [
		{
			title: 'Sections',
			items: [
				"Rows sit under bars that carry each section's totals and stick while you scroll",
				'Section by one or two columns, or none',
				'A rate divides two sums, so a small row never counts as much as a large one',
				'Changing the sectioned value moves the row, and the totals that moved light up'
			]
		},
		{
			title: 'Editing',
			items: [
				'One click, Enter or typing edits; Tab goes along the row',
				'Lists for options, a calendar for dates, a switch for true or false',
				'Paste a block from a spreadsheet; drag a block to see its sum',
				'Undo and redo, from the toolbar or the keyboard',
				'Every change is reported first, and you can refuse it'
			]
		},
		{
			title: 'Rows and columns',
			items: [
				'Tick rows by dragging down the boxes, then set or remove them at once',
				'A right-click menu for the row, or for every ticked one',
				'Sort, filter, move, resize and hide columns from their headers',
				'Saved views, search and CSV export',
				'Only the rows in view are drawn; tested with 20,000'
			]
		},
		{
			title: 'Rows from a server',
			items: [
				'`manual` shows the rows as they come: the server searches, filters and sorts',
				'`rowCount`, `totals` and `facets` carry what only the server can count',
				'The last fetch stays on screen, dimmed, while the next one runs',
				"Columns can be written with TanStack Table's names: `accessorKey`, `header`, `meta`"
			]
		},
		{
			title: 'Parts for a table of your own',
			items: [
				'`Panel` is the bordered box for the toolbar and the table',
				'`Viewport` is the bordered box around the table, which scrolls sideways inside it',
				'`Search` is an input group with a search icon and an optional end slot',
				'`DensitySelect` picks comfortable or compact',
				'`DisplayMenu` is one popover with density, an optional switch and optional column chips',
				'`DepthMenu` is an expand-all button with a jump-to-depth menu',
				"`RowToggle` is the expand button for a row's first cell, driven by plain props",
				'`Pagination` holds no state: you pass the page and handle the changes'
			]
		}
	],
	examples: [
		{
			id: 'editing',
			title: 'Editing',
			description:
				'Each column type has its own editor. `id` names the key an edit sets; give a column `write` when the value lives elsewhere.',
			component: Editing,
			file: `${DIR}/editing.svelte`
		},
		{
			id: 'sections',
			title: 'Sections',
			description:
				'`groupable` columns show in the Sections menu. `total` is `sum`, or the two figures of a rate: `{ of, per }`.',
			component: Sections,
			file: `${DIR}/sections.svelte`
		},
		{
			id: 'links',
			title: 'Rows that open a page',
			description:
				'`rowHref` makes the title a link. A click on it, or on any cell that cannot be edited, opens the page; ⌘ or Ctrl opens a new tab. Edit the title from its pencil.',
			component: Links,
			file: `${DIR}/links.svelte`
		},
		{
			id: 'saving',
			title: 'Saving changes',
			description:
				'`onChange` runs before each change, undo included. Save it from there, or return `false` to refuse it.',
			component: Saving,
			file: `${DIR}/saving.svelte`
		},
		{
			id: 'server',
			title: 'Rows from a server',
			description:
				'With `manual` the grid shows one page as it comes. Fetch again when `query`, `filters`, `sort` or the page change, and pass back `rowCount`, `totals` and `facets`. While more rows match than are loaded, the rows are not sectioned, and ticking, bulk edits and export reach the loaded rows only.',
			component: Remote,
			file: `${DIR}/remote.svelte`
		},
		{
			id: 'column-defs',
			title: "Columns in TanStack Table's names",
			description:
				"`accessorKey` or `accessorFn`, `header` as text, and the grid's own settings in `meta`. An edit writes to the `accessorKey`. Render functions for `header` and `cell` are not read: use the `cell` snippet in `meta`.",
			component: ColumnDefs,
			file: `${DIR}/column-defs.svelte`
		},
		{
			id: 'own-table',
			title: 'A table of your own',
			description:
				'The small parts work without `Root`. They hold no rows, so they fit TanStack Table or a plain table.',
			component: OwnTable,
			file: `${DIR}/own-table.svelte`
		},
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
			title: 'Root',
			description:
				'Also takes `ref`, `class` and the attributes of a `div`. Give it a height: the table scrolls inside it. `children` gets the grid, for `bind:value={grid.query}` and parts of your own.',
			rows: [
				{
					name: 'rows',
					type: 'T[]',
					description:
						'Bindable. An edit replaces the row it changes, so keep them in `$state.raw`.'
				},
				{
					name: 'columns',
					type: 'GridColumn<T>[] | GridColumnDef<T>[]',
					description:
						"See below. The first is the row's title: pinned, and always shown. `GridColumnDef` is the same column in TanStack Table's names: `id`, `accessorKey` or `accessorFn`, `header`, and the rest in `meta`."
				},
				{
					name: 'getRowId',
					type: '(row: T) => string',
					default: 'row.id',
					description: 'A stable id for each row.'
				},
				{
					name: 'onChange',
					type: '(change: GridChange<T>) => boolean | void',
					description:
						'Runs before each change, with its `reason`, `edits`, `changed`, `added` and `removed` rows. Return `false` to refuse it.'
				},
				{
					name: 'createRow',
					type: '(within: Record<string, string>) => T',
					description:
						'Makes an empty row that fits the section it goes in. Without it there is no way to add one.'
				},
				{
					name: 'removable',
					type: 'boolean',
					default: 'false',
					description: 'The menus offer to remove rows.'
				},
				{
					name: 'grouping',
					type: 'string[]',
					default: '[]',
					description: 'Ids of the columns the rows are sectioned by, outermost first. Bindable.'
				},
				{
					name: 'defaultLevel',
					type: 'number',
					description: 'How deep the sections open at first. 1 shows the outermost only.'
				},
				{
					name: 'keepEmpty',
					type: 'boolean',
					default: 'false',
					description: "A section for each of the column's options, also the empty ones."
				},
				{
					name: 'sort, sortGroups, filters, query',
					type: 'SortState, boolean, ColumnFilter[], string',
					description: 'Which rows show, and in what order. Each bindable.'
				},
				{
					name: 'hidden, order, widths, density, subtotals',
					type: 'string[], string[], Record<string, number>, Density, boolean',
					description: 'How the table is set up. Each bindable.'
				},
				{
					name: 'selection',
					type: 'string[]',
					default: '[]',
					description: 'Ids of the ticked rows. Bindable.'
				},
				{
					name: 'noun',
					type: '{ one: string; many: string }',
					default: "{ one: 'row', many: 'rows' }",
					description: 'What a row is called, for buttons and counts.'
				},
				{
					name: 'manual',
					type: 'boolean',
					default: 'false',
					description:
						'The rows come from a server, searched, filtered and sorted already. The grid shows them as they are.'
				},
				{
					name: 'rowCount',
					type: 'number',
					description:
						'With `manual`: how many rows match on the server. The last line counts these. Leave it out when every matching row is loaded.'
				},
				{
					name: 'loading',
					type: 'boolean',
					default: 'false',
					description:
						'With `manual`: a fetch is running. The rows stay, dimmed, and the grid is `aria-busy`.'
				},
				{
					name: 'totals',
					type: 'Record<string, number | null>',
					description:
						'With `manual`: the figures of the last line by column id, over every matching row. While more match than are loaded, one you leave out stays blank.'
				},
				{
					name: 'facets',
					type: 'Record<string, FacetOption[]>',
					description:
						"With `manual`: the values a column's filter lists, by column id, as `{ value, label?, count? }`. Without it the list holds the loaded rows' values, with no counts."
				}
			]
		},
		{
			title: 'ColumnFilter',
			description:
				'What `filters` holds, for a server to read. `listOf`, `rangeOf` and `dateBounds` parse a value, and `filterRows` applies the lot in Node.',
			rows: [
				{ name: 'columnId', type: 'string', description: 'The column it narrows.' },
				{
					name: 'operator',
					type: 'FilterOperator',
					description:
						'`contains`, `notContains`, `is`, `isNot`, `anyOf`, `noneOf`, `gt`, `lt`, `gte`, `lte`, `eq`, `range`, `on`, `before`, `after`, `between`, `within`, `empty`, `notEmpty`, `isTrue`, `isFalse`.'
				},
				{
					name: 'value',
					type: 'string',
					description:
						'Text, or a number as text. For `anyOf` and `noneOf` a JSON list (`["won","lost"]`). For `range` two numbers, either may be blank (`100..500`). For dates a day (`2027-03-01`), two for `between` (`2027-03-01..2027-03-31`), or a `within` period such as `next-30`.'
				}
			]
		},
		{
			title: 'GridColumn',
			rows: [
				{
					name: 'id, header',
					type: 'string',
					description: 'The id is also the key an edit sets on the row.'
				},
				{
					name: 'type',
					type: "'text' | 'number' | 'currency' | 'percent' | 'domain' | 'tag' | 'person' | 'date' | 'boolean'",
					description:
						'How the value is drawn, edited, filtered and sorted. A percent is a share: 0.42.'
				},
				{ name: 'accessor', type: '(row: T) => CellValue', description: "The column's value." },
				{ name: 'editable', type: 'boolean', description: 'A click or typing changes it.' },
				{
					name: 'sortable',
					type: 'boolean',
					default: 'true',
					description: 'False leaves sorting out of the column menu.'
				},
				{
					name: 'filterable',
					type: 'boolean',
					default: 'true',
					description: 'False leaves Filter out of the column menu and the chips.'
				},
				{
					name: 'write',
					type: '(row: T, value: CellValue) => T',
					description: 'The row with a new value, when it is not simply the key named by `id`.'
				},
				{
					name: 'options',
					type: 'ColumnOption[]',
					description: 'Choices to pick from, with a label and the dot color of a tag.'
				},
				{ name: 'groupable', type: 'boolean', description: 'Rows can be sectioned by it.' },
				{
					name: 'total',
					type: "'sum' | { of, per }",
					description:
						'What a section and the last line show: the sum, or one sum divided by another.'
				},
				{
					name: 'summary',
					type: '(rows: T[]) => string',
					description: 'A few words for a section, where there is no figure to add up.'
				},
				{
					name: 'band',
					type: 'string',
					description: 'The header band over it. Neighbours with the same one share it.'
				},
				{
					name: 'format, currency, width, minWidth',
					type: '(value: number) => string, string, number, number',
					description: 'How figures read, and how wide the column starts.'
				},
				{
					name: 'cell, headerAddon, menuItems',
					type: 'Snippet',
					description: 'Your own cell content, header button and menu items.'
				}
			]
		},
		{
			title: 'Parts inside Root',
			description:
				'Each takes `ref`, `class` and the attributes of its element, but for `RowMenuItems`, which is the items alone.',
			rows: [
				{
					name: 'Table',
					type: 'rowHref, rowMenu, empty',
					description:
						"The rows. `rowHref` gives the address of a row's page; `rowMenu` is a snippet that gets the row, or every ticked one; `empty` shows when there are none. `aria-label` is required."
				},
				{ name: 'Toolbar', type: 'children', description: 'A line of controls. Gone while empty.' },
				{
					name: 'ViewMenu',
					type: 'views, value',
					description: 'Saved setups to switch, save and delete. `views` and `value` bind.'
				},
				{
					name: 'GroupMenu',
					type: '',
					description: 'What the rows are sectioned by, with a × for a flat table.'
				},
				{ name: 'GroupNav', type: '', description: 'The sections, to jump to.' },
				{ name: 'Filters', type: '', description: 'The filters that are on, to change or remove.' },
				{
					name: 'Status',
					type: '',
					description: 'The sum of the selected cells, or else what the last change did.'
				},
				{ name: 'UndoRedo', type: '', description: 'One step back or forward.' },
				{
					name: 'ExportButton',
					type: 'filename',
					description: 'Saves the rows that match as CSV, in the order on screen.'
				},
				{ name: 'AddButton', type: '', description: 'Adds a row. Needs `createRow`.' },
				{
					name: 'SelectionBar',
					type: 'children',
					description: 'Sets or removes the ticked rows. `children` adds your own buttons.'
				},
				{
					name: 'RowMenuItems',
					type: 'rows, children',
					description: 'The usual items for `rowMenu`. `children` adds your own.'
				}
			]
		},
		{
			title: 'The grid',
			description:
				'What `children` of `Root` gets, and `useDataGrid()` returns in a component inside it.',
			rows: [
				{
					name: 'edit, setAll, insert, remove',
					type: 'methods',
					description: 'Change rows as one step to undo.'
				},
				{ name: 'undo, redo, canUndo, canRedo', type: '', description: 'The steps.' },
				{
					name: 'query, filters, sort, grouping, hidden, density, selection, ...',
					type: 'read and write',
					description: 'The same as the props of `Root`.'
				},
				{
					name: 'filtered, sorted, groups, all, selectedRows',
					type: 'read only',
					description:
						'The rows after search, filters and sort, and the sections with their totals.'
				},
				{
					name: 'add, jump, focus, refocus',
					type: 'methods',
					description:
						'Add a row and open its title, scroll to a section, put the focus on a cell, or give it back to the last one.'
				},
				{
					name: 'choices, visible, depthMenu',
					type: '',
					description: 'The props of `DisplayMenu` and `DepthMenu`, ready to pass.'
				}
			]
		},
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
