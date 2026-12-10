import Basic from '../demos/metric-card/basic.svelte';
import Chart from '../demos/metric-card/chart.svelte';
import Delta from '../demos/metric-card/delta.svelte';
import Open from '../demos/metric-card/open.svelte';
import Tones from '../demos/metric-card/tones.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/metric-card';

const docs: ItemDocs = {
	lead: 'A card for one figure: a title, the number, its change from a prior figure and an optional chart.',
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import UsersIcon from '@lucide/svelte/icons/users';
  import { MetricCard } from '#lib/components/ui/metric-card/index.js';
</script>

<MetricCard
  title="Active users"
  icon={UsersIcon}
  tone="emerald"
  meta="Last 7 days"
  value="382"
  delta={{ value: 382, prior: 310, change: 'absolute' }}
  caption="Highest this quarter"
/>`
		}
	],
	features: [
		{
			title: 'Header',
			items: [
				'A title with an icon tinted by `tone`',
				'`meta` text at the top right',
				'With `href` or `onOpen`, the meta becomes a link or button with a chevron'
			]
		},
		{
			title: 'Figure',
			items: [
				'`value` is shown as given, so format it first',
				'An optional `unit` after the value',
				'`delta` draws a Delta Pill comparing `value` with `prior`',
				'A `caption` line under the figure'
			]
		},
		{
			title: 'Chart',
			items: [
				'A `chart` snippet sits under the figure',
				'The chart area takes the tone colour, so a chart drawn in `currentColor` matches the icon'
			]
		},
		{
			title: 'Tones',
			items: ['`neutral`, `pink`, `orange`, `amber`, `lime`, `emerald`, `sky` and `violet`']
		}
	],
	examples: [
		{
			id: 'basic',
			title: 'Basic',
			description: 'A title, an icon, `meta`, a `value` and a `caption`.',
			component: Basic,
			file: `${DIR}/basic.svelte`
		},
		{
			id: 'tones',
			title: 'Tones',
			description: '`tone` colours the icon, and the chart if there is one.',
			component: Tones,
			file: `${DIR}/tones.svelte`
		},
		{
			id: 'delta',
			title: 'Delta',
			description:
				'`delta` takes the options of Delta Pill. Set `change: "absolute"` for the gap, `lowerIsBetter` when a fall is good, and `windows` for a hover with both figures.',
			component: Delta,
			file: `${DIR}/delta.svelte`
		},
		{
			id: 'open',
			title: 'Open link',
			description: '`onOpen` turns the meta into a button with a chevron. `href` makes it a link.',
			component: Open,
			file: `${DIR}/open.svelte`
		},
		{
			id: 'chart',
			title: 'Chart',
			description:
				'The `chart` snippet takes any chart. This one is an SVG line in `currentColor`.',
			component: Chart,
			file: `${DIR}/chart.svelte`
		}
	],
	api: [
		{
			title: 'MetricCard',
			description: 'Other props go to the outer `div`.',
			rows: [
				{ name: 'title', type: 'string', description: 'The card title.' },
				{
					name: 'icon',
					type: 'Component',
					description: 'An icon before the title, coloured by `tone`.'
				},
				{
					name: 'tone',
					type: "'neutral' | 'pink' | 'orange' | 'amber' | 'lime' | 'emerald' | 'sky' | 'violet'",
					default: "'neutral'",
					description: 'Colours the icon and the chart (the chart draws in `currentColor`).'
				},
				{
					name: 'meta',
					type: 'string',
					description: 'Small text at the top right, such as "Today · kW".'
				},
				{
					name: 'href',
					type: 'string',
					description:
						'Makes the meta a link with a chevron. Modified clicks stay with the browser.'
				},
				{
					name: 'onOpen',
					type: '() => void',
					description:
						'Called on click. Alone it makes the meta a button; with `href` it replaces navigation.'
				},
				{ name: 'value', type: 'string', description: 'The headline figure, already formatted.' },
				{ name: 'unit', type: 'string', description: 'Shown after the value.' },
				{
					name: 'delta',
					type: 'MetricCardDelta',
					description: 'The change from a prior figure, drawn by Delta Pill.'
				},
				{ name: 'caption', type: 'string', description: 'A line of text under the figure.' },
				{
					name: 'chart',
					type: 'Snippet',
					description: 'Any chart. Sits under the figure and caption.'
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
			title: 'MetricCardDelta',
			description: 'The same options as Delta Pill, without its element attributes.',
			rows: [
				{ name: 'value', type: 'number | null', description: 'The current figure.' },
				{
					name: 'prior',
					type: 'number | null',
					description:
						'The comparison figure. Missing, not finite, or zero for a relative change draws nothing.'
				},
				{
					name: 'change',
					type: "'relative' | 'absolute'",
					default: "'relative'",
					description: '`relative` reads as a % of the prior; `absolute` as the gap itself.'
				},
				{ name: 'unit', type: 'string', description: 'Follows an absolute change, such as `kW`.' },
				{
					name: 'windows',
					type: '[string, string]',
					description:
						'Labels for the current and prior figure. When set, a hover shows both figures and the change.'
				},
				{
					name: 'format',
					type: 'DeltaFormat',
					default: "'number'",
					description: 'How figures are formatted in the hover and in an absolute change.'
				},
				{ name: 'formatOptions', type: 'DeltaFormatOptions', description: 'Options for `format`.' },
				{
					name: 'lowerIsBetter',
					type: 'boolean',
					default: 'false',
					description: 'Flips the colour: a fall is good.'
				}
			]
		}
	]
};

export default docs;
