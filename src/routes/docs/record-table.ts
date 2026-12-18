import Columns from '../demos/record-table/columns.svelte';
import Editing from '../demos/record-table/editing.svelte';
import Filters from '../demos/record-table/filters.svelte';
import Remote from '../demos/record-table/remote.svelte';
import Slots from '../demos/record-table/slots.svelte';
import Views from '../demos/record-table/views.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/record-table';

const docs: ItemDocs = {
	lead: 'A spreadsheet-feel table for flat records: typed cells, inline editing, filters, saved views and keyboard navigation.',
	setup: [
		{
			text: 'Grid focus, the cell block, column reorder and the virtualizer come from `@ui-sdk/core` (beta, pinned). Add its layer as the first line of your stylesheet.',
			snippet: { lang: 'css', file: 'src/app.css', code: '@layer ui-sdk;\n@import "tailwindcss";' }
		},
		{
			text: 'The item ships with `record-table-data.ts`, the demo rows. Delete it once the table reads your own rows.'
		}
	],
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import RecordTable from '#lib/components/record-table/record-table.svelte';
  import type { RecordColumn } from '#lib/components/record-table/types.js';

  type Account = { id: string; company: string; revenue: number | null };

  let rows = $state<Account[]>([]);

  const columns: RecordColumn<Account>[] = [
    { id: 'company', header: 'Company', type: 'text', accessor: (r) => r.company, editable: true },
    { id: 'revenue', header: 'Revenue', type: 'currency', accessor: (r) => r.revenue, aggregate: 'sum' }
  ];
</script>

<RecordTable
  data={{ rows, columns }}
  getRowId={(r) => r.id}
  onCellCommit={(rowId, columnId, value) =>
    (rows = rows.map((r) => (r.id === rowId ? { ...r, [columnId]: value } : r)))}
/>`
		}
	],
	features: [
		{
			title: 'Cells',
			items: [
				'Types: text, number, currency, domain chip, tag, person, date, true/false',
				'Pinned title column with a chip that opens the row',
				'Letter or logo square and a placeholder for the title',
				'Your own cell content through a `cell` snippet'
			]
		},
		{
			title: 'Editing',
			items: [
				'Click, Enter, F2 or typing opens a cell',
				'Searchable picker for options, a calendar for dates',
				'Saving dot and saved check mark per cell',
				'The table reports edits; your rows stay yours'
			]
		},
		{
			title: 'Filter, sort, search',
			items: [
				'Filters apply when you click Apply filter, shown in a chip bar',
				'Pick any of or none of the values, with a count per value',
				'Numbers: between, at least, at most',
				'Dates: a day, a range, or a period like the next 30 days',
				'Search box; sort and filter from each column menu',
				'Turn sort or filter off per column with `sortable` and `filterable`'
			]
		},
		{
			title: 'Columns',
			items: [
				'Reorder by drag or keyboard from the grip',
				'Resize from the header edge down to `minWidth`; double-click resets',
				'A `grow` column takes the spare width',
				'Menu per column: sort, filter, move, hide',
				'Calculate figure per column in the footer'
			]
		},
		{
			title: 'Rows and keyboard',
			items: [
				'One tab stop; arrow keys move between cells',
				'Select a block by drag or Shift+arrows; copy as tab-separated text',
				'Row checkboxes you can drag across',
				'Right-click (or Shift+F10) row menu',
				'Virtualized rows',
				'`selectable={false}` leaves the checkboxes out'
			]
		},
		{
			title: 'Rows from a server',
			items: [
				'`remote`: the server searches, filters and sorts; the table shows the rows as given',
				'The next page loads as you scroll near the end',
				'Placeholder rows under the real header while the first page loads',
				'The last rows stay, dimmed, while a new list loads',
				'A column whose values are on their way shows placeholder bars (`pending`)',
				'Filter lists and Export from your server'
			]
		},
		{
			title: 'Toolbar',
			items: [
				'Saved views; the picker reads "Custom view" once you change it',
				'Columns popover: show and hide columns, grouped by `group`, with an optional pane beside the list (`columnsAside`) and an action per column (`columnAction`)',
				'The footer counts the rows; screen readers hear the count from the toolbar',
				'Density',
				'CSV export of what shows'
			]
		}
	],
	examples: [
		{
			id: 'editing',
			title: 'Editing',
			description:
				'Mark columns `editable` and write each `onCellCommit` into your rows. `cellStatus` shows a dot while saving and a check mark once saved.',
			component: Editing,
			file: `${DIR}/editing.svelte`
		},
		{
			id: 'filters',
			title: 'Filters',
			description:
				'Bind `filters` to start with some and read them back. Tag and person columns pick from their values; numbers take a range.',
			component: Filters,
			file: `${DIR}/filters.svelte`
		},
		{
			id: 'views',
			title: 'Saved views',
			description:
				'Each view sets sort, filters, hidden columns and density. `onViewSave` hands you the current state to name and add.',
			component: Views,
			file: `${DIR}/views.svelte`
		},
		{
			id: 'columns',
			title: 'Column layout',
			description:
				'Bind `order`, `hidden` and `widths` to keep the layout the user makes. Drag a header edge or the grip to try it.',
			component: Columns,
			file: `${DIR}/columns.svelte`
		},
		{
			id: 'snippets',
			title: 'Toolbar, header, footer and empty state',
			description:
				'`toolbar` adds buttons after the search box, `headerExtra` draws a second header row (here `RecordFill`), `footer` adds a last row and `empty` shows when there are no rows.',
			component: Slots,
			file: `${DIR}/slots.svelte`
		},
		{
			id: 'remote',
			title: 'Rows from a server',
			description:
				'Pass `remote` and load the rows yourself: the first page when `query`, `filters` or `sort` change, the next one from `onEnd`. `loading` dims the rows (placeholder rows before the first page), `loadingMore` shows under the last row. Filter lists and Export come from your server too. Columns adds a Forecast column from its side pane (`columnsAside`); it shows as `pending` while it loads, is neither `sortable` nor `filterable`, has no footer figures and comes out with its X (`columnAction`).',
			component: Remote,
			file: `${DIR}/remote.svelte`
		}
	],
	api: [
		{
			title: 'RecordTable',
			description: 'Props marked bindable can be read back with `bind:`.',
			rows: [
				{
					name: 'data',
					type: '{ rows: T[]; columns: RecordColumn<T>[] }',
					description: '`columns[0]` is the title: pinned, cannot move or hide.'
				},
				{ name: 'getRowId', type: '(row: T) => string', description: 'A stable id per row.' },
				{
					name: 'onCellCommit',
					type: '(rowId, columnId, value) => void',
					description: 'An edit was made. Write it into your rows.'
				},
				{
					name: 'selectable',
					type: 'boolean',
					default: 'true',
					description:
						'Rows can be ticked. False leaves the checkbox column, select-all, Space and drag-select out.'
				},
				{
					name: 'remote',
					type: 'RecordRemote',
					description:
						'Rows from a server: `data.rows` is what is loaded so far, already searched, filtered and sorted. See RecordRemote.'
				},
				{
					name: 'selection',
					type: 'string[]',
					default: '[]',
					description: 'Checked row ids. Bindable.'
				},
				{ name: 'sort', type: 'SortState', default: 'null', description: 'Bindable.' },
				{ name: 'filters', type: 'ColumnFilter[]', default: '[]', description: 'Bindable.' },
				{
					name: 'order',
					type: 'string[]',
					description: 'Movable column ids in display order. Bindable.'
				},
				{
					name: 'hidden',
					type: 'string[]',
					default: '[]',
					description: 'Hidden column ids. Bindable.'
				},
				{
					name: 'widths',
					type: 'Record<string, number>',
					default: '{}',
					description: 'Widths the user dragged, by column id. Bindable.'
				},
				{ name: 'density', type: 'Density', default: "'comfortable'", description: 'Bindable.' },
				{ name: 'query', type: 'string', default: "''", description: 'Search text. Bindable.' },
				{ name: 'views', type: 'RecordView[]', description: 'Named views for the toolbar picker.' },
				{ name: 'view', type: 'string', description: 'Id of the view last picked. Bindable.' },
				{
					name: 'onViewSave',
					type: '(state) => void',
					description: '"Save as new view" was picked.'
				},
				{
					name: 'exportName',
					type: 'string | null',
					default: "'records'",
					description: 'CSV file name; `null` hides Export.'
				},
				{
					name: 'cellStatus',
					type: 'CellStatus',
					description: 'Saving dot or saved check per `rowId:columnId`.'
				},
				{ name: 'onRowOpen', type: '(rowId) => void', description: 'The title chip was pressed.' },
				{
					name: 'onCellOpen',
					type: '(rowId, columnId) => void',
					description: 'A cell that is not editable was pressed.'
				},
				{
					name: 'openRowId',
					type: 'string | null',
					default: 'null',
					description: 'The row shown as open, for example in a side panel.'
				},
				{
					name: 'activeCell',
					type: 'CellRef | null',
					default: 'null',
					description: 'The cell with the ring. Bindable; setting it scrolls to it.'
				},
				{
					name: 'onColumnFilter',
					type: '(columnId) => boolean | void',
					description: 'Return true to open your own filter.'
				},
				{
					name: 'rowMenu',
					type: 'Snippet<[RowMenuTarget]>',
					description: 'Right-click menu items. Use `ContextMenu.Item`.'
				},
				{ name: 'toolbar', type: 'Snippet', description: 'After the search box and Columns.' },
				{
					name: 'columnsAside',
					type: 'Snippet',
					description:
						'A second pane in the Columns popover, beside the list: a catalog of columns to add, say.'
				},
				{
					name: 'columnAction',
					type: 'Snippet<[RecordColumn]>',
					description: "After a column's name in the Columns list, like a remove button."
				},
				{
					name: 'headerExtra',
					type: 'Snippet<[{ columnId; filled }]>',
					description: 'A second header row.'
				},
				{ name: 'footer', type: 'Snippet', description: 'A last row, like "Add row".' },
				{ name: 'empty', type: 'Snippet', description: 'Shown when there are no rows.' },
				{ name: 'addColumn', type: 'Snippet', description: 'A header cell after the last column.' },
				{
					name: 'onActiveCellChange',
					type: '(cell: CellRef | null) => void',
					description: 'The cell with the ring changed.'
				},
				{
					name: 'fill',
					type: 'boolean',
					default: 'false',
					description:
						'Fill the height the parent gives instead of stopping at 32rem. The parent sets the height and lays the table out as a flex column.'
				},
				{
					name: 'aria-label',
					type: 'string',
					default: "'Records'",
					description: 'Names the grid for screen readers.'
				},
				{ name: 'class', type: 'string', description: 'Added to the panel.' },
				{
					name: 'ref',
					type: 'HTMLDivElement | null',
					description: 'Bindable. The panel also takes the attributes of a `div`.'
				}
			]
		},
		{
			title: 'RecordColumn',
			rows: [
				{ name: 'id', type: 'string', description: 'Unique per table.' },
				{ name: 'header', type: 'string', description: 'Header text.' },
				{
					name: 'type',
					type: 'ColumnType',
					description: 'text, number, currency, domain, tag, person, date, boolean.'
				},
				{
					name: 'accessor',
					type: '(row: T) => CellValue',
					description: 'Reads the value from a row.'
				},
				{
					name: 'editable',
					type: 'boolean',
					description: 'Click, Enter, F2 or typing opens the cell.'
				},
				{
					name: 'options',
					type: 'ColumnOption[]',
					description: 'Choices of a tag or person column, with tones.'
				},
				{ name: 'width', type: 'number', default: '150', description: 'Pixels.' },
				{
					name: 'minWidth',
					type: 'number',
					default: '60',
					description: 'Narrowest the user can drag it.'
				},
				{ name: 'grow', type: 'boolean', description: 'Takes the spare width.' },
				{ name: 'facet', type: 'boolean', description: 'Filter a text column by picking values.' },
				{
					name: 'values',
					type: '(row: T) => string[]',
					description: 'Separate values of a multi-value cell. Implies `facet`.'
				},
				{
					name: 'group',
					type: 'string',
					description: 'Lists the column under this heading in the Columns popover.'
				},
				{ name: 'aggregate', type: 'Aggregate', description: 'The footer figure it starts with.' },
				{
					name: 'aggregates',
					type: 'Aggregate[]',
					description: 'The footer choices offered. Empty: no footer menu.'
				},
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
					name: 'pending',
					type: 'boolean',
					description: 'Its values are on their way: placeholder bars in its cells.'
				},
				{
					name: 'icon',
					type: 'Component<{ class?: string }>',
					description: 'Before the header text and in menus.'
				},
				{
					name: 'avatar',
					type: '(row: T) => string | null | undefined',
					description: 'Logo URL, or nothing for the first letter.'
				},
				{ name: 'placeholder', type: 'string', description: 'Muted text while empty.' },
				{
					name: 'format',
					type: '(value: number) => string',
					description: 'Formats numbers in cells and footer.'
				},
				{ name: 'currency', type: 'string', default: "'USD'", description: 'ISO 4217 code.' },
				{
					name: 'inputType',
					type: 'InputKind',
					description: 'The keyboard a phone shows while editing.'
				},
				{ name: 'cell', type: 'Snippet<[T]>', description: 'Your own cell content.' },
				{ name: 'headerAddon', type: 'Snippet', description: 'After the header button.' },
				{ name: 'menuItems', type: 'Snippet', description: 'Extra column menu items.' }
			]
		},
		{
			title: 'RecordRemote',
			rows: [
				{
					name: 'total',
					type: 'number | null',
					description: 'Rows in the whole list as searched and filtered. Null while not known.'
				},
				{
					name: 'all',
					type: 'number | null',
					description: 'Rows before search and filters, for the "x of y" count.'
				},
				{
					name: 'loading',
					type: 'boolean',
					description:
						'A new list is on its way. Rows dim after 300ms; with none, placeholder rows show.'
				},
				{
					name: 'loadingMore',
					type: 'boolean',
					description: 'The next page is on its way.'
				},
				{
					name: 'onEnd',
					type: '() => boolean | void | Promise<void>',
					description:
						'Scrolled near the end while more remain: append the next page. Return false when you cannot load now.'
				},
				{
					name: 'list',
					type: 'string | null',
					description:
						'Names the list the rows belong to; a new one scrolls to the top. Null while the old rows show.'
				},
				{
					name: 'facets',
					type: '(columnId) => Promise<FacetOption[]>',
					description: 'A filter list from the server, asked when the filter opens.'
				},
				{
					name: 'onExport',
					type: '() => void',
					description: 'Export was pressed: export the whole list.'
				}
			]
		}
	]
};

export default docs;
