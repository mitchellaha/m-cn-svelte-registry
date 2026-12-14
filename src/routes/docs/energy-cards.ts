import Bars from '../demos/energy-cards/bars.svelte';
import Line from '../demos/energy-cards/line.svelte';
import Open from '../demos/energy-cards/open.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/energy-cards';

const docs: ItemDocs = {
	lead: 'A grid of metric cards, each with a small SVG chart that ships inside the block.',
	setup: [
		{
			text: 'The item ships with `energy-cards-data.ts`, six demo cards. Delete it once the cards read your own meters.'
		}
	],
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import EnergyCards from '#lib/components/energy-cards/energy-cards.svelte';
  import type { EnergyCardsData } from '#lib/components/energy-cards/types.js';

  const data: EnergyCardsData = {
    cards: [
      {
        id: 'solar',
        title: 'Solar',
        tone: 'amber',
        value: '2.1',
        unit: 'kW',
        caption: 'Peak 3.0 kW at 13:00',
        chart: {
          label: 'Solar output today',
          x: { min: 8, max: 15 },
          y: { min: 0, max: 3.5 },
          series: [{ points: [{ x: 8, y: 0 }, { x: 12, y: 2.8 }, { x: 15, y: 1.5 }] }]
        }
      }
    ]
  };
</script>

<EnergyCards {data} />`
		}
	],
	features: [
		{
			title: 'Cards',
			items: [
				'Title, icon, tone, small meta text, headline figure with a unit',
				'Change pill from `delta`, and a caption line',
				'Chevron and `onOpen` callback with the card id',
				'Grid of one, two or three columns by width'
			]
		},
		{
			title: 'Chart',
			items: [
				'Lines (linear, step or smooth), with an optional area fill',
				'Bars, shaded bands, dashed reference lines and event triangles',
				'`now` splits actual from forecast: later parts are dotted',
				'Dots and labels at points with `marks`'
			]
		},
		{
			title: 'Accessibility',
			items: ['Each chart needs a `label`, read as an image by assistive tech']
		}
	],
	examples: [
		{
			id: 'open',
			title: 'Opening a card',
			description: 'Pass `onOpen` and each card shows a chevron. The callback gets the card id.',
			component: Open,
			file: `${DIR}/open.svelte`
		},
		{
			id: 'line',
			title: 'Line with now marker',
			description:
				'A smooth series with an area fill. `now` ends the solid line; the rest is dotted. `marks` puts a dot on the current point.',
			component: Line,
			file: `${DIR}/line.svelte`
		},
		{
			id: 'bars',
			title: 'Bars, line and band',
			description:
				'`bars` take a `level` that sets their shade. `lines` draws a dashed limit and `bands` shades a stretch of x.',
			component: Bars,
			file: `${DIR}/bars.svelte`
		}
	],
	api: [
		{
			title: 'EnergyCards',
			rows: [
				{ name: 'data', type: 'EnergyCardsData', description: '`{ cards: EnergyCard[] }`.' },
				{
					name: 'onOpen',
					type: '(id: string) => void',
					description: "Shows a chevron on each card and is called with the card's id."
				},
				{
					name: 'class',
					type: 'string',
					description:
						'Extra classes on the grid. The root also takes `ref` and the usual div attributes.'
				}
			]
		},
		{
			title: 'EnergyCard',
			description: 'What each `MetricCard` is built from.',
			rows: [
				{ name: 'id', type: 'string', description: 'Stable id, passed to `onOpen`.' },
				{ name: 'title', type: 'string', description: 'Card title.' },
				{ name: 'icon', type: 'Component', description: 'Icon beside the title.' },
				{
					name: 'tone',
					type: "'neutral' | 'pink' | 'orange' | 'amber' | 'lime' | 'emerald' | 'sky' | 'violet'",
					default: "'neutral'",
					description: 'Colors the icon and the chart.'
				},
				{
					name: 'meta',
					type: 'string',
					description: 'Small text at the top right, such as "Today · kW".'
				},
				{ name: 'value', type: 'string', description: 'The headline figure, already formatted.' },
				{ name: 'unit', type: 'string', description: 'Shown beside the value.' },
				{
					name: 'delta',
					type: 'DeltaPillOptions',
					description:
						'Change from a prior figure: `value`, `prior`, and optionally `change`, `unit`, `format`, `formatOptions`, `lowerIsBetter`.'
				},
				{ name: 'caption', type: 'string', description: 'A line under the figure.' },
				{ name: 'chart', type: 'EnergyChart', description: 'What the chart draws.' }
			]
		},
		{
			title: 'EnergyChart',
			description: 'The same props `TrendChart` takes, plus `label`.',
			rows: [
				{
					name: 'label',
					type: 'string',
					description: 'Required. The sentence a screen reader hears.'
				},
				{
					name: 'x',
					type: '{ min: number; max: number; ticks?: { value; label; strong? }[] }',
					description: 'The x axis.'
				},
				{
					name: 'y',
					type: '{ min: number; max: number; ticks?: { value; label; strong? }[] }',
					description: 'The y axis.'
				},
				{
					name: 'series',
					type: 'TrendSeries[]',
					description:
						'`points`, `curve` (`linear`, `step`, `smooth`), `area`, `muted`, `dashed`, `domain`.'
				},
				{
					name: 'bars',
					type: 'TrendBar[]',
					description: '`x`, `y`, optional `label` and `level` (`low`, `mid`, `high`).'
				},
				{
					name: 'lines',
					type: 'TrendLine[]',
					description: 'Dashed horizontal lines: `y`, optional `label` and `note`.'
				},
				{
					name: 'bands',
					type: 'TrendBand[]',
					description: 'Shaded stretches across `x` or `y`, with an optional `label`.'
				},
				{
					name: 'marks',
					type: 'TrendMark[]',
					description:
						'Dots: `x`, `y`, `kind` (`now` or `ring`), optional `label` and `labelPosition`.'
				},
				{
					name: 'events',
					type: 'number[]',
					description: 'Triangles on the baseline at these x values.'
				},
				{
					name: 'now',
					type: 'number',
					description: 'Where actuals end: a vertical rule, lines dotted after it, areas cut at it.'
				},
				{
					name: 'aspect',
					type: 'number',
					default: '4',
					description: 'Width over height of the plot.'
				}
			]
		}
	]
};

export default docs;
