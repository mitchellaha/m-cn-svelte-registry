import Bar from '../demos/meter/bar.svelte';
import Basic from '../demos/meter/basic.svelte';
import NoTotal from '../demos/meter/no-total.svelte';
import Over from '../demos/meter/over.svelte';
import Tones from '../demos/meter/tones.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/meter';

const docs: ItemDocs = {
	lead: 'A usage bar split into parts, for storage, budgets and quotas.',
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import * as Meter from '#lib/components/ui/meter/index.js';

  const parts = [
    { label: 'Photos', value: 81 },
    { label: 'Video', value: 58 }
  ];
</script>

<Meter.Root {parts} total={256} unit="GB" tone="sky">
  <Meter.Header>Storage</Meter.Header>
  <Meter.Bar />
  <Meter.Legend />
</Meter.Root>`
		}
	],
	features: [
		{
			title: 'Parts',
			items: [
				'`Header` names the meter and shows how much is used',
				'`Bar` draws the parts, then the free space',
				'`Legend` lists every part with its value',
				'Use any of them alone, in any order'
			]
		},
		{
			title: 'Color',
			items: [
				'One `tone` for the meter, each part a step paler than the last',
				'Or a `tone` on each part'
			]
		},
		{
			title: 'Interaction',
			items: [
				'Point at a part or its legend entry to see its value and share in the header',
				'Tab to the bar, then Left, Right, Home and End step through the parts; Escape clears',
				'Bind `active` to link it to something else on the page'
			]
		}
	],
	examples: [
		{
			id: 'basic',
			title: 'Basic',
			description:
				'A `total` leaves free space at the end. Parts share the `tone`, each a step paler.',
			component: Basic,
			file: `${DIR}/basic.svelte`
		},
		{
			id: 'tones',
			title: 'Color per part',
			description: 'Set `tone` on a part to give it a color of its own.',
			component: Tones,
			file: `${DIR}/tones.svelte`
		},
		{
			id: 'no-total',
			title: 'No total',
			description: 'Without a `total`, the parts fill the bar.',
			component: NoTotal,
			file: `${DIR}/no-total.svelte`
		},
		{
			id: 'over',
			title: 'Over the total',
			description:
				'When the parts pass the `total`, the header turns red. `format` writes the values.',
			component: Over,
			file: `${DIR}/over.svelte`
		},
		{
			id: 'bar',
			title: 'Bar only',
			description: 'With no `Header` to name it, give the `Bar` an `aria-label`.',
			component: Bar,
			file: `${DIR}/bar.svelte`
		}
	],
	api: [
		{
			title: 'Meter.Root',
			description: 'Other props go to the outer `div`.',
			rows: [
				{
					name: 'parts',
					type: 'Meter.Part[]',
					description:
						'`{ label, value, tone? }`, drawn in the order given. Each label must be unique.'
				},
				{
					name: 'total',
					type: 'number',
					description: 'What the whole bar stands for. Unset or 0, the parts fill the bar.'
				},
				{ name: 'unit', type: 'string', description: 'Follows every value, such as "GB".' },
				{
					name: 'format',
					type: '(value: number) => string',
					description: 'How values are written. The default groups the digits.'
				},
				{
					name: 'freeLabel',
					type: 'string',
					default: "'Free'",
					description: 'Names the free space in the legend.'
				},
				{
					name: 'tone',
					type: "'neutral' | 'red' | 'pink' | 'orange' | 'amber' | 'lime' | 'emerald' | 'sky' | 'violet'",
					default: "'neutral'",
					description: 'Color of the parts with no `tone` of their own.'
				},
				{
					name: 'active',
					type: 'string | null',
					default: 'null',
					description: 'The label of the part picked out. Bindable.'
				},
				{
					name: 'children',
					type: 'Snippet<[MeterState]>',
					description: 'The parts. Takes the shared state, for a part of your own.'
				}
			]
		},
		{
			title: 'Other parts',
			description: 'Each takes `class`, a bindable `ref` and the attributes of its element.',
			rows: [
				{
					name: 'Header',
					type: 'div',
					description:
						'Takes the name as `children`. Shows the amount used, or the part picked out.'
				},
				{
					name: 'Bar',
					type: 'div',
					description:
						'The bar. `decorative` hides it from assistive tech and the Tab order, for a bar beside a list of the same figures.'
				},
				{
					name: 'Legend',
					type: 'ul',
					description: 'Every part by name and value, then the free space.'
				},
				{
					name: 'Swatch',
					type: 'span',
					description:
						'A small square drawn like a part, for a list of your own. Takes `step` (its place in the bar), `tone` and `solid`. Works outside a meter.'
				}
			]
		},
		{
			title: 'MeterState',
			description:
				'Passed to `children`, or from `useMeter()` in a component of your own inside `Meter.Root`.',
			rows: [
				{ name: 'parts', type: 'Meter.Part[]', description: 'The parts.' },
				{
					name: 'labelId',
					type: 'string',
					description: 'The id of the `Header` name, which labels the `Bar`.'
				},
				{ name: 'freeLabel', type: 'string', description: 'What the free space is called.' },
				{ name: 'used', type: 'number', description: 'The sum of the parts.' },
				{ name: 'total', type: 'number', description: 'The total given, or the sum of the parts.' },
				{
					name: 'free',
					type: 'number',
					description: 'What is left of the total. Never below zero.'
				},
				{ name: 'over', type: 'boolean', description: 'True when the parts pass the total.' },
				{
					name: 'active',
					type: 'string | null',
					description: 'The label of the part picked out. Can be set.'
				},
				{ name: 'part', type: 'Meter.Part | null', description: 'The part picked out.' },
				{ name: 'figures', type: '(part) => string', description: "A part's value and share." },
				{ name: 'readout', type: 'string', description: 'What the header shows on the right.' },
				{ name: 'amount', type: '(value) => string', description: 'A value with the unit.' },
				{
					name: 'share',
					type: '(value) => string | null',
					description: 'A value as a % of the total.'
				},
				{
					name: 'hover',
					type: '(part) => attributes',
					description: 'Spread on an element to link its hover to the rest of the meter.'
				}
			]
		}
	]
};

export default docs;
