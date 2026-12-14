import Basic from '../demos/metric-card/basic.svelte';
import Breakdown from '../demos/metric-card/breakdown.svelte';
import Chart from '../demos/metric-card/chart.svelte';
import ChartBreakdown from '../demos/metric-card/chart-breakdown.svelte';
import Delta from '../demos/metric-card/delta.svelte';
import Drill from '../demos/metric-card/drill.svelte';
import Fold from '../demos/metric-card/fold.svelte';
import Open from '../demos/metric-card/open.svelte';
import Period from '../demos/metric-card/period.svelte';
import Share from '../demos/metric-card/share.svelte';
import TableExample from '../demos/metric-card/table.svelte';
import Tones from '../demos/metric-card/tones.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/metric-card';

const docs: ItemDocs = {
	lead: 'A card for one figure, built from parts: a title, the number, its change, and optionally a chart or the lines behind it.',
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import UsersIcon from '@lucide/svelte/icons/users';
  import { DeltaPill } from '#lib/components/ui/delta-pill/index.js';
  import * as MetricCard from '#lib/components/ui/metric-card/index.js';
</script>

<MetricCard.Root tone="emerald">
  <MetricCard.Header>
    <MetricCard.Title><UsersIcon /> Active users</MetricCard.Title>
    <MetricCard.Action>Last 7 days</MetricCard.Action>
  </MetricCard.Header>
  <MetricCard.Content>
    <MetricCard.Value>
      382
      <DeltaPill value={382} prior={310} change="absolute" />
    </MetricCard.Value>
    <MetricCard.Description>Highest this quarter</MetricCard.Description>
  </MetricCard.Content>
</MetricCard.Root>`
		}
	],
	features: [
		{
			title: 'Parts',
			items: [
				"The same shape as shadcn-svelte's Card: `Root`, `Header`, `Title`, `Action`, `Content` and `Description`",
				'`Value`, `Unit`, `Chart` and `Breakdown` are added for figures',
				'Leave out any part you do not need'
			]
		},
		{
			title: 'Tone',
			items: [
				'`tone` on `Root` colours the icon, the chart and the breakdown',
				'`neutral`, `pink`, `orange`, `amber`, `lime`, `emerald`, `sky` and `violet`',
				'Your own parts can read it from `--metric-card-tone`'
			]
		},
		{
			title: 'Breakdown',
			items: [
				'`Breakdown` holds the lines that add up to the figure; pick what goes inside',
				'`BreakdownBar` is a Meter of the lines',
				'`BreakdownList` lists the lines, with `share`, `limit` and `selectable`; with none set, every line shows',
				'A shadcn Table or your own chart can take the place of either',
				'Parts share hover and selection, so pointing at one lights up the others'
			]
		}
	],
	examples: [
		{
			id: 'basic',
			title: 'Basic',
			description: 'An icon in `Title`, text in `Action`, then `Value` and `Description`.',
			component: Basic,
			file: `${DIR}/basic.svelte`
		},
		{
			id: 'tones',
			title: 'Tones',
			description: '`tone` colours the icon, and the chart or breakdown if there is one.',
			component: Tones,
			file: `${DIR}/tones.svelte`
		},
		{
			id: 'delta',
			title: 'Delta',
			description: 'Put a Delta Pill inside `Value`, after the figure and any `Unit`.',
			component: Delta,
			file: `${DIR}/delta.svelte`
		},
		{
			id: 'open',
			title: 'Open link',
			description: '`Action` holds any control. Here it is a ghost Button with a chevron.',
			component: Open,
			file: `${DIR}/open.svelte`
		},
		{
			id: 'chart',
			title: 'Chart',
			description: '`Chart` takes any chart. This one is an SVG line in `currentColor`.',
			component: Chart,
			file: `${DIR}/chart.svelte`
		},
		{
			id: 'breakdown',
			title: 'Breakdown',
			description:
				'`Breakdown` holds the lines behind the figure and `BreakdownList` lists them. With no options, it shows them all.',
			component: Breakdown,
			file: `${DIR}/breakdown.svelte`
		},
		{
			id: 'share',
			title: 'Share',
			description:
				'`BreakdownBar` is one bar split by line. `share` adds the % and a matching dot to the list. Point at either to light up both.',
			component: Share,
			file: `${DIR}/share.svelte`
		},
		{
			id: 'fold',
			title: 'Fold',
			description:
				'`limit` on the list shows the first few lines and folds the rest under their subtotal.',
			component: Fold,
			file: `${DIR}/fold.svelte`
		},
		{
			id: 'drill',
			title: 'Drill',
			description:
				'`selectable` makes each line a button. Bind `selected` on `Breakdown` and choose what the figure shows.',
			component: Drill,
			file: `${DIR}/drill.svelte`
		},
		{
			id: 'table',
			title: 'Table',
			description:
				'For your own columns, put a shadcn Table in place of the list. `Breakdown` passes its state to `children`; spread `breakdown.row(line)` on a row to link it to the bar.',
			component: TableExample,
			file: `${DIR}/table.svelte`
		},
		{
			id: 'chart-breakdown',
			title: 'Chart and breakdown',
			description: 'A `Chart` in `Content`, then a `Breakdown` under it.',
			component: ChartBreakdown,
			file: `${DIR}/chart-breakdown.svelte`
		},
		{
			id: 'period',
			title: 'Period menu',
			description:
				'A dropdown menu in `Action` swaps the lines. This card also uses the bar, the fold and the selection together.',
			component: Period,
			file: `${DIR}/period.svelte`
		}
	],
	api: [
		{
			title: 'MetricCard.Root',
			description: 'Other props go to the outer `div`.',
			rows: [
				{
					name: 'tone',
					type: "'neutral' | 'pink' | 'orange' | 'amber' | 'lime' | 'emerald' | 'sky' | 'violet'",
					default: "'neutral'",
					description: 'Colours the icon, the chart and the breakdown.'
				},
				{
					name: 'ref',
					type: 'HTMLDivElement | null',
					default: 'null',
					description: 'The outer element. Bindable.'
				}
			]
		},
		{
			title: 'Other parts',
			description:
				'Each takes `children`, `class`, a bindable `ref` and the attributes of its element.',
			rows: [
				{ name: 'Header', type: 'div', description: 'Holds `Title` and `Action` on one row.' },
				{
					name: 'Title',
					type: 'h3',
					description: 'The name of the figure. An icon inside takes the tone.'
				},
				{
					name: 'Action',
					type: 'div',
					description: 'The top right: plain text, a button, a link or a menu.'
				},
				{ name: 'Content', type: 'div', description: 'Holds `Value`, `Description` and `Chart`.' },
				{
					name: 'Value',
					type: 'div',
					description: 'The figure, already formatted. `Unit` and a Delta Pill go inside it.'
				},
				{ name: 'Unit', type: 'span', description: 'Small text after the figure.' },
				{ name: 'Description', type: 'p', description: 'A line under the figure.' },
				{
					name: 'Chart',
					type: 'div',
					description: 'Any chart. Sits at the bottom and sets `currentColor` to the tone.'
				},
				{
					name: 'BreakdownBar',
					type: 'div',
					description:
						'A Meter of the lines, inside `Breakdown`. Takes no `children`. Hidden from assistive tech, because the list or table has the same figures; when the bar stands alone, set `decorative={false}` and an `aria-label`.'
				}
			]
		},
		{
			title: 'MetricCard.Breakdown',
			description:
				'Takes `class`, a bindable `ref` and the attributes of a `div`. Goes after `Content`. The lines should add up to the figure. Put any of the parts below inside, in any order.',
			rows: [
				{
					name: 'lines',
					type: 'MetricCard.Line[]',
					description: '`{ label, value }`, drawn in the order given. Each label must be unique.'
				},
				{
					name: 'format',
					type: 'DeltaFormat',
					default: "'number'",
					description: 'How the lines are formatted.'
				},
				{ name: 'formatOptions', type: 'DeltaFormatOptions', description: 'Options for `format`.' },
				{
					name: 'selected',
					type: 'string | null',
					default: 'null',
					description: 'The label of the selected line. Bindable.'
				},
				{
					name: 'children',
					type: 'Snippet<[BreakdownState]>',
					description: 'The parts. Takes the shared state, for a table or a part of your own.'
				}
			]
		},
		{
			title: 'MetricCard.BreakdownList',
			description:
				'A row per line. With no options set, every line is listed. Takes `class`, a bindable `ref` and the attributes of a `div`.',
			rows: [
				{
					name: 'share',
					type: 'boolean',
					default: 'false',
					description: "Adds each line's % of the total, and a dot in its shade of the bar."
				},
				{
					name: 'limit',
					type: 'number',
					description:
						'How many lines to list before folding the rest. Unset lists them all. One line left over is listed, not folded. A selected line holds the fold open; folding clears it.'
				},
				{
					name: 'selectable',
					type: 'boolean',
					default: 'false',
					description:
						'Makes each line a button that sets `selected` on `Breakdown`. Pressing it again clears it.'
				}
			]
		},
		{
			title: 'BreakdownState',
			description:
				'Passed to `children`, or from `useBreakdown()` in a component of your own inside `Breakdown`.',
			rows: [
				{ name: 'lines', type: 'MetricCard.Line[]', description: 'The lines.' },
				{
					name: 'row',
					type: '(line) => attributes',
					description: 'Spread on a row to link its hover and highlight to the other parts.'
				},
				{
					name: 'format',
					type: '(value) => string',
					description: 'A figure in the format set on `Breakdown`.'
				},
				{
					name: 'step',
					type: '(line) => number',
					description: "A line's place in the bar, from 0. `Meter.Swatch` takes it."
				},
				{ name: 'share', type: '(line) => string | null', description: "A line's % of the total." },
				{
					name: 'opacity',
					type: '(line) => number',
					description: "The strength of a line's colour in the bar."
				},
				{
					name: 'toggle',
					type: '(line | null) => void',
					description: 'Selects a line, or clears it when already selected.'
				},
				{ name: 'selected', type: 'string | null', description: 'The label of the selected line.' },
				{
					name: 'hovered',
					type: 'string | null',
					description: 'The label of the line under the pointer.'
				}
			]
		},
		{
			title: 'Helpers',
			rows: [
				{
					name: 'shareOf',
					type: '(line, lines) => string | null',
					description: 'A line\'s part of the total, such as "24.5%".'
				},
				{ name: 'totalOf', type: '(lines) => number', description: 'The sum of the lines.' }
			]
		}
	]
};

export default docs;
