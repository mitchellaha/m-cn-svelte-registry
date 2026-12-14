import Basic from '../demos/matrix-grid/basic.svelte';
import Columns from '../demos/matrix-grid/columns.svelte';
import Grouping from '../demos/matrix-grid/grouping.svelte';
import Paged from '../demos/matrix-grid/paged.svelte';
import Selection from '../demos/matrix-grid/selection.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/matrix-grid';

const docs: ItemDocs = {
	lead: 'A grouped table of figures: roll rows up by any dimension, with totals that stay correct under search and filters.',
	setup: [
		{
			text: 'The item ships with `matrix-grid-data.ts`, 1,200 generated stores and a schema. Delete it once you pass your own rows and schema.'
		}
	],
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import MatrixGrid from '#lib/components/matrix-grid/matrix-grid.svelte';
  import type { MatrixSchema } from '#lib/components/matrix-grid/types.js';

  type Sale = { id: string; region: string; rep: string; revenue: number; cost: number };

  let rows: Sale[] = [];

  const schema: MatrixSchema<Sale> = {
    rowId: (r) => r.id,
    label: { header: 'Rep', value: (r) => r.rep },
    dimensions: [{ id: 'region', label: 'Region', value: (r) => r.region }],
    figures: [
      { id: 'revenue', band: 'Sales', header: 'Revenue', kind: 'money', value: (r) => r.revenue },
      {
        id: 'margin',
        band: 'Sales',
        header: 'Margin %',
        kind: 'percent',
        ratio: { numerator: (r) => r.revenue - r.cost, denominator: (r) => r.revenue }
      }
    ]
  };
</script>

<MatrixGrid data={rows} {schema} grouping={['region']} />`
		}
	],
	features: [
		{
			title: 'Grouping and totals',
			items: [
				'Group by one or more dimensions, outermost first, from the Group menu',
				'A group sums its rows; a `ratio` figure sums numerators over denominators, never averaging rates',
				'Totals add up exactly the rows left after search and filters',
				'A total row sticks to the bottom'
			]
		},
		{
			title: 'Columns',
			items: [
				'Figures sit in header bands; consecutive figures with one `band` share a header',
				'Show or hide figures from the Columns menu',
				'Drag a header edge to resize; double-click resets that column',
				'The label column is pinned, and the header sticks while scrolling',
				'Fit width stretches narrow columns to fill the grid'
			]
		},
		{
			title: 'Find and narrow',
			items: [
				'Sort by the label or any figure',
				'Search the rows by label and dimension values',
				'Filter a figure by a range from its header',
				'An advanced filter with and/or rules, such as `is`, `contains`, `between` and blank'
			]
		},
		{
			title: 'Many rows',
			items: [
				'Scroll mode renders only the rows in view, at a fixed row height',
				'Or page the rows, with the page sizes you give',
				'Comfortable and compact densities',
				'Export the rows shown to CSV, or only the selected ones'
			]
		},
		{
			title: 'Selection and actions',
			items: [
				'`selectable` adds a checkbox column; a group checkbox selects every row under it',
				'A selection bar appears over the bottom with a Clear button and your `selectionActions`',
				'`rowActions` and `groupActions` fill a menu column with your items',
				'Arrow keys, Home, End and Page Up/Down move between cells; Enter toggles a group'
			]
		}
	],
	examples: [
		{
			id: 'basic',
			title: 'Basic',
			description: 'Sixty stores grouped by region.',
			component: Basic,
			file: `${DIR}/basic.svelte`
		},
		{
			id: 'grouping',
			title: 'Grouping',
			description: 'Bind `grouping` to read or set the dimensions, outermost first.',
			component: Grouping,
			file: `${DIR}/grouping.svelte`
		},
		{
			id: 'columns',
			title: 'Columns',
			description: 'Bind `columns` to choose which figures show.',
			component: Columns,
			file: `${DIR}/columns.svelte`
		},
		{
			id: 'selection',
			title: 'Selection',
			description: '`selectable` and a bound `selected`, with a `selectionActions` snippet.',
			component: Selection,
			file: `${DIR}/selection.svelte`
		},
		{
			id: 'paged',
			title: 'Paged rows',
			description: 'Start in paged mode with comfortable rows, and turn off export.',
			component: Paged,
			file: `${DIR}/paged.svelte`
		}
	],
	api: [
		{
			title: 'MatrixGrid',
			rows: [
				{
					name: 'data',
					type: 'T[]',
					description: 'The input rows. Search and filters narrow them; grouping rolls them up.'
				},
				{
					name: 'schema',
					type: 'MatrixSchema<T>',
					description: 'How to read a row: id, label, dimensions and figures.'
				},
				{
					name: 'grouping',
					type: 'string[]',
					default: '[]',
					description: 'Dimension ids to group by, outermost first. Bindable.'
				},
				{
					name: 'columns',
					type: 'string[]',
					default: 'every figure',
					description: 'Figure ids shown. Schema order wins. Bindable.'
				},
				{
					name: 'sorting',
					type: 'SortingState',
					default: '[]',
					description:
						'At most one sort: `[{ id, desc }]`, where `id` is a figure id or `LABEL_ID`. Bindable.'
				},
				{
					name: 'widths',
					type: 'Record<string, number>',
					default: '{}',
					description:
						'Column widths in px by column id (`LABEL_ID` for the label). Empty uses defaults. Bindable.'
				},
				{
					name: 'defaultRowMode',
					type: "'paged' | 'virtual'",
					default: "'virtual'",
					description: 'Start as a pager or as one scrolling list. The Display menu changes it.'
				},
				{
					name: 'defaultDensity',
					type: "'comfortable' | 'compact'",
					default: "'compact'",
					description: 'Starting row density.'
				},
				{
					name: 'defaultFitWidth',
					type: 'boolean',
					default: 'true',
					description: 'Stretch columns to fill the grid when they are narrower in total.'
				},
				{
					name: 'pageSizes',
					type: 'number[]',
					default: '[25, 50, 100]',
					description: 'Page sizes in paged mode. The first is the start.'
				},
				{
					name: 'height',
					type: 'number',
					default: '600',
					description:
						'Max height of the scrolling table in px. The header and total row stick inside it.'
				},
				{
					name: 'searchPlaceholder',
					type: 'string',
					default: "'Search...'",
					description: 'Placeholder of the search box.'
				},
				{
					name: 'totalLabel',
					type: 'string',
					default: "'Total'",
					description: 'First cell of the total row.'
				},
				{
					name: 'exportFileName',
					type: 'string | false',
					default: "'matrix.csv'",
					description: 'CSV file name. `false` hides the export button.'
				},
				{
					name: 'selectable',
					type: 'boolean',
					default: 'false',
					description: 'Adds a pinned checkbox column.'
				},
				{
					name: 'selected',
					type: 'string[]',
					default: '[]',
					description:
						'Selected row ids from `schema.rowId`. Rows a filter hides stay selected. Bindable.'
				},
				{
					name: 'selectionActions',
					type: 'Snippet<[T[]]>',
					description: 'Bulk actions in the selection bar. Receives the selected rows.'
				},
				{
					name: 'rowActions',
					type: 'Snippet<[T]>',
					description:
						'Items for a row menu (`DropdownMenu.Item` and friends). Adds a pinned menu column.'
				},
				{
					name: 'groupActions',
					type: 'Snippet<[{ label: string; rows: T[] }]>',
					description:
						'Items for a group row menu. Receives its label and the matching rows under it.'
				},
				{
					name: 'actionsSide',
					type: "'start' | 'end'",
					default: "'end'",
					description: 'Edge the menu column pins to: after the figures, or beside the label.'
				},
				{
					name: 'class',
					type: 'string',
					description:
						'Classes on the root. The root also takes a bindable `ref` and the attributes of a div.'
				}
			]
		},
		{
			title: 'MatrixSchema',
			rows: [
				{ name: 'rowId', type: '(row: T) => string', description: 'A stable unique id per row.' },
				{
					name: 'label',
					type: '{ header, value, detail? }',
					description: 'The pinned first column. `detail` adds a second line.'
				},
				{
					name: 'dimensions',
					type: 'MatrixDimension<T>[]',
					description:
						'Grouping choices. Each has an `id`, a `label` and a `value(row)` that returns a string.'
				},
				{ name: 'figures', type: 'MatrixFigure<T>[]', description: 'The numeric columns.' }
			]
		},
		{
			title: 'MatrixFigure',
			rows: [
				{
					name: 'id',
					type: 'string',
					description: 'Unique id, used by `columns`, `sorting` and `widths`.'
				},
				{ name: 'header', type: 'string', description: 'Column header.' },
				{ name: 'band', type: 'string', description: 'Header band the column sits under.' },
				{
					name: 'kind',
					type: "'money' | 'percent' | 'count' | 'number'",
					description: 'How the value reads. Percent filters compare whole numbers: 42 for 42%.'
				},
				{
					name: 'value',
					type: '(row: T) => number | null',
					description: 'A row value. A group sums these. `null` is left out.'
				},
				{
					name: 'ratio',
					type: '{ numerator, denominator }',
					description:
						'For a rate. A row reads numerator / denominator; a group sums each side first.'
				},
				{
					name: 'max',
					type: 'number',
					description: 'Caps a value, row or group, such as 1 for percent complete.'
				},
				{
					name: 'format',
					type: '(value: number) => string',
					description: "Replaces the kind's formatting."
				}
			]
		}
	]
};

export default docs;
