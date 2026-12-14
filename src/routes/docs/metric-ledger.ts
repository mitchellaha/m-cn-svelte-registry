import Actions from '../demos/metric-ledger/actions.svelte';
import Change from '../demos/metric-ledger/change.svelte';
import Formats from '../demos/metric-ledger/formats.svelte';
import Loading from '../demos/metric-ledger/loading.svelte';
import Sections from '../demos/metric-ledger/sections.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/metric-ledger';

const docs: ItemDocs = {
	lead: 'A KPI table with a row per metric and a column per entity, so you can read across and compare.',
	setup: [
		{
			text: 'The item ships with `metric-ledger-data.ts`, the demo figures. Delete it once the ledger reads your own data.'
		}
	],
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import MetricLedger from '#lib/components/metric-ledger/metric-ledger.svelte';
  import type { MetricLedgerData } from '#lib/components/metric-ledger/types.js';

  const data: MetricLedgerData = {
    columns: [
      { id: 'north', label: 'North' },
      { id: 'south', label: 'South' }
    ],
    sections: [
      {
        metrics: [
          {
            id: 'headcount',
            label: 'Headcount',
            cells: { north: { value: 214, prior: 209 }, south: { value: 97, prior: 99 } }
          }
        ]
      }
    ]
  };
</script>

<MetricLedger title="People" {data} />`
		}
	],
	features: [
		{
			title: 'Cells',
			items: [
				'Value in `number`, `currency` or `percent` format',
				'Small note under the value',
				'A missing cell reads as a dash, never zero',
				'No total column, so a ratio is never summed'
			]
		},
		{
			title: 'Trend and change',
			items: [
				'Sparkline per cell from `trend`, drawn as a smooth curve',
				'Change pill against `prior`, with a hover that shows both figures when `windows` is set',
				'`lowerIsBetter` flips the pill color',
				'Sparkline and pill columns appear only when some cell uses them'
			]
		},
		{
			title: 'Layout',
			items: [
				'Optional section bands with a title',
				'Hover note on a metric label from `info`',
				'Trailing `actions` snippet per row',
				'On a phone the sparkline hides and the pill moves under the value'
			]
		},
		{
			title: 'State',
			items: [
				'`loading` shows an ellipsis in place of figures',
				'Empty state when there are no metrics'
			]
		}
	],
	examples: [
		{
			id: 'formats',
			title: 'Formats and missing cells',
			description:
				'`format` and `formatOptions` set how a value reads. The West column has no Returns cell, so it shows a dash.',
			component: Formats,
			file: `${DIR}/formats.svelte`
		},
		{
			id: 'change',
			title: 'Sparklines and change pills',
			description:
				'`trend` draws a sparkline and `prior` adds a pill. `windows` names the two periods in the hover. Turnover is `lowerIsBetter`, so a fall is green.',
			component: Change,
			file: `${DIR}/change.svelte`
		},
		{
			id: 'sections',
			title: 'Sections and label notes',
			description:
				'A section with a `title` draws a band row. `info` on a metric adds a hover note on its label.',
			component: Sections,
			file: `${DIR}/sections.svelte`
		},
		{
			id: 'actions',
			title: 'Row actions',
			description:
				'The `actions` snippet gets the metric and draws a last cell per row. The column exists only when you pass it.',
			component: Actions,
			file: `${DIR}/actions.svelte`
		},
		{
			id: 'loading',
			title: 'Loading',
			description:
				'While `loading` is true, figures read as an ellipsis and the sparklines and pills hide.',
			component: Loading,
			file: `${DIR}/loading.svelte`
		}
	],
	api: [
		{
			title: 'MetricLedger',
			rows: [
				{ name: 'title', type: 'string', description: 'Header of the label column.' },
				{ name: 'data', type: 'MetricLedgerData', description: 'Columns, sections and metrics.' },
				{
					name: 'loading',
					type: 'boolean',
					default: 'false',
					description: 'Figures read as an ellipsis while true.'
				},
				{
					name: 'actions',
					type: 'Snippet<[LedgerMetric]>',
					description:
						'Trailing cell per row, such as a menu or link. The column is drawn only when set.'
				},
				{
					name: 'sparklineClass',
					type: 'string',
					default: "'text-primary'",
					description: 'Sparkline color, as a text color class.'
				},
				{
					name: 'class',
					type: 'string',
					description:
						'Extra classes on the outer box. The root also takes `ref` and the usual div attributes.'
				}
			]
		},
		{
			title: 'MetricLedgerData',
			rows: [
				{
					name: 'columns',
					type: '{ id: string; label: string }[]',
					description: 'One per entity.'
				},
				{
					name: 'sections',
					type: 'LedgerSection[]',
					description: 'Each has an optional `title` (a band row) and its `metrics`.'
				},
				{
					name: 'windows',
					type: '[string, string]',
					description: '[current, prior] labels for the pill hover. Omit for a bare pill.'
				}
			]
		},
		{
			title: 'LedgerMetric',
			rows: [
				{ name: 'id', type: 'string', description: 'Stable id for the row.' },
				{ name: 'label', type: 'string', description: 'Row label.' },
				{ name: 'info', type: 'string', description: 'Hover note on the label.' },
				{
					name: 'format',
					type: "'number' | 'currency' | 'percent'",
					default: "'number'",
					description: 'A percent is a ratio: 0.379 reads as 37.9%.'
				},
				{
					name: 'formatOptions',
					type: '{ decimals?: number; currency?: string; compact?: boolean }',
					description: 'Fraction digits, ISO currency code (default USD) and compact notation.'
				},
				{
					name: 'lowerIsBetter',
					type: 'boolean',
					description: 'Flips the pill color: a fall is good.'
				},
				{
					name: 'cells',
					type: 'Record<string, LedgerCell | undefined>',
					description: 'Keyed by column id. A column with no cell reads as a dash.'
				}
			]
		},
		{
			title: 'LedgerCell',
			rows: [
				{ name: 'value', type: 'number | null', description: 'The figure.' },
				{
					name: 'prior',
					type: 'number | null',
					description: 'The comparison figure. Present and not zero gives a change pill.'
				},
				{ name: 'note', type: 'string', description: 'Small line under the value.' },
				{
					name: 'trend',
					type: '(number | null)[]',
					description: 'Sparkline points, oldest first. Fewer than two numbers draws nothing.'
				}
			]
		}
	]
};

export default docs;
