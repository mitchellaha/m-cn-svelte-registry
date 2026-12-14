import Basic from '../demos/treasury-waterfall-grid/basic.svelte';
import Groups from '../demos/treasury-waterfall-grid/groups.svelte';
import Small from '../demos/treasury-waterfall-grid/small.svelte';
import Window from '../demos/treasury-waterfall-grid/window.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/treasury-waterfall-grid';

const docs: ItemDocs = {
	lead: 'A monthly cash plan against actuals, grouped by line, with closing cash and net burn derived from your figures.',
	setup: [
		{
			text: 'The item ships with `treasury-waterfall-grid-data.ts`, sample data. Delete it once the grid reads your own.'
		}
	],
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import TreasuryWaterfallGrid from '#lib/components/treasury-waterfall-grid/treasury-waterfall-grid.svelte';
  import type { TreasuryData } from '#lib/components/treasury-waterfall-grid/types.js';

  const data: TreasuryData = {
    months: ['Jan 2026', 'Feb 2026', 'Mar 2026'],
    lines: [
      { kind: 'opening', id: 'opening', name: 'Opening Cash', icon: 'opening',
        actualSeed: 100000, plan: [100000, 105000, 98000] },
      { kind: 'movement', id: 'movement', name: 'Operating Movement', icon: 'movement' },
      { kind: 'authored', id: 'sales', name: 'Sales', icon: 'income', flow: 'operating',
        plan: [40000, 42000, 45000], actual: [38000, 44000, 41000] }
    ],
    groups: [{ id: 'cash', name: 'Cash', icon: 'wallet', lines: ['opening', 'movement', 'sales'] }]
  };
</script>

<TreasuryWaterfallGrid {data} windowSize={3} />`
		}
	],
	features: [
		{
			title: 'Derived figures',
			items: [
				'Only authored lines carry figures; the rest is computed',
				'Actual opening cash chains from the prior month closing',
				'Operating movement sums the lines marked `operating`',
				'Closing cash and net burn sit in the footer for each month'
			]
		},
		{
			title: 'Tabs',
			items: [
				'Actuals, Plan and Variance over the same rows',
				'Variance shows the gap between actual and plan per cell'
			]
		},
		{
			title: 'Reading plan misses',
			items: [
				'A ring on each group shows plan attainment over the window',
				'A badge on each line shows its largest monthly miss as a percent',
				'A miss of 15% or more reads as a warning'
			]
		},
		{
			title: 'Navigation',
			items: [
				'A window of months slides one month at a time with the arrows',
				'Groups expand to their lines; a depth menu opens or closes all of them',
				'Search lines by name, or pick one group from the select',
				'Groups are paged; the Display menu sets density'
			]
		}
	],
	examples: [
		{
			id: 'basic',
			title: 'Basic',
			description: 'The sample data with the default five-month window.',
			component: Basic,
			file: `${DIR}/basic.svelte`
		},
		{
			id: 'window',
			title: 'Window',
			description: '`windowSize` shows fewer months. `defaultMonthIndex` picks the first one.',
			component: Window,
			file: `${DIR}/window.svelte`
		},
		{
			id: 'groups',
			title: 'Groups',
			description: 'Only the groups you list appear. A line can belong to more than one.',
			component: Groups,
			file: `${DIR}/groups.svelte`
		},
		{
			id: 'small',
			title: 'Your own data',
			description:
				'The smallest useful shape: an opening line, a movement line and two authored lines.',
			component: Small,
			file: `${DIR}/small.svelte`
		}
	],
	api: [
		{
			title: 'TreasuryWaterfallGrid',
			rows: [
				{ name: 'data', type: 'TreasuryData', description: 'Months, lines and groups.' },
				{
					name: 'windowSize',
					type: 'number',
					default: '5',
					description: 'Months shown at once. The arrows slide this window over `data.months`.'
				},
				{
					name: 'defaultMonthIndex',
					type: 'number',
					default: '0',
					description: 'Index of the first month shown. Clamped so the window fits.'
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
			title: 'TreasuryData',
			rows: [
				{
					name: 'months',
					type: 'string[]',
					description: 'Column labels, such as "Apr 2026". May be longer than the window.'
				},
				{
					name: 'lines',
					type: 'TreasuryLine[]',
					description: 'An `opening` line, a `movement` line and any number of `authored` lines.'
				},
				{
					name: 'groups',
					type: 'TreasuryGroup[]',
					description:
						'Expandable rows. Each lists line ids in `lines`; a line may appear in several.'
				}
			]
		},
		{
			title: 'TreasuryLine',
			description: 'A union on `kind`.',
			rows: [
				{
					name: "kind: 'authored'",
					type: '{ flow, plan, actual }',
					description:
						'`plan` and `actual` hold one figure per month, outflows negative. `flow` is `operating` (counts toward net burn) or `financing` (moves cash only).'
				},
				{
					name: "kind: 'opening'",
					type: '{ plan, actualSeed }',
					description:
						'`plan` is the opening balance per month. `actualSeed` seeds the first actual opening; later ones chain from the prior closing.'
				},
				{
					name: "kind: 'movement'",
					type: '{}',
					description: 'Derived: the sum of the operating lines. Carries no figures.'
				},
				{
					name: 'id, name, icon',
					type: 'string, string, TreasuryIcon',
					description:
						'On every kind. `icon` is a key such as "wallet" or "income"; see `types.ts`.'
				}
			]
		},
		{
			title: 'TreasuryGroup',
			rows: [
				{ name: 'id', type: 'string', description: 'Unique id.' },
				{ name: 'name', type: 'string', description: 'Row and select label.' },
				{ name: 'icon', type: 'TreasuryIcon', description: 'Icon key for the group tile.' },
				{ name: 'lines', type: 'string[]', description: 'Ids of the lines under this group.' }
			]
		}
	]
};

export default docs;
