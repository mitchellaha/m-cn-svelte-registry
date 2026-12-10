import Absolute from '../demos/delta-pill/absolute.svelte';
import Direction from '../demos/delta-pill/direction.svelte';
import Formats from '../demos/delta-pill/formats.svelte';
import Windows from '../demos/delta-pill/windows.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/delta-pill';

const docs: ItemDocs = {
	lead: 'A small pill that shows how a figure changed against its prior figure, with an arrow and a color.',
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import { DeltaPill } from '#lib/components/ui/delta-pill/index.js';
</script>

<DeltaPill value={214} prior={209} />`
		}
	],
	features: [
		{
			title: 'Reading the change',
			items: [
				'Relative by default: a percent of the prior figure',
				'`change="absolute"` shows the gap itself, with an optional `unit`',
				'A percent figure reads in points, such as `-1.7 pts`',
				'Under 0.1% of the prior counts as flat'
			]
		},
		{
			title: 'Color and direction',
			items: [
				'Green for good, red for bad, muted for flat',
				'`lowerIsBetter` flips the color so a fall is good',
				'Trend up, trend down or minus icon'
			]
		},
		{
			title: 'Hover',
			items: [
				'Set `windows` to open a tooltip with both figures and the change',
				'The pill takes focus when `windows` is set, so the keyboard can open it'
			]
		},
		{
			title: 'Missing data',
			items: [
				'Draws nothing when `value` or `prior` is null or not finite',
				'A relative change from a prior of zero draws nothing; use `change="absolute"`'
			]
		}
	],
	examples: [
		{
			id: 'formats',
			title: 'Formats',
			description:
				'`format` sets how figures read: `number`, `currency` or `percent`. `formatOptions` sets decimals, currency code and compact notation.',
			component: Formats,
			file: `${DIR}/formats.svelte`
		},
		{
			id: 'direction',
			title: 'Good and bad',
			description:
				'A rise is green. With `lowerIsBetter` a rise is red and a fall is green. Equal figures read as flat.',
			component: Direction,
			file: `${DIR}/direction.svelte`
		},
		{
			id: 'absolute',
			title: 'Absolute change',
			description:
				'`change="absolute"` shows the gap in the figure format, with a `unit` if you set one. It works from a prior of zero.',
			component: Absolute,
			file: `${DIR}/absolute.svelte`
		},
		{
			id: 'windows',
			title: 'Windows tooltip',
			description:
				'Pass `windows` as `[current, prior]` labels. Hover or focus the pill to see both figures and the change.',
			component: Windows,
			file: `${DIR}/windows.svelte`
		}
	],
	api: [
		{
			title: 'DeltaPill',
			description: 'Other `span` attributes pass through to the element.',
			rows: [
				{ name: 'value', type: 'number | null', description: 'The current figure.' },
				{
					name: 'prior',
					type: 'number | null',
					description:
						'The comparison figure. Missing or not finite draws nothing; so does zero for a relative change.'
				},
				{
					name: 'change',
					type: "'relative' | 'absolute'",
					default: "'relative'",
					description:
						'Relative reads as a percent of the prior. Absolute reads as the gap, in `format` and `unit`.'
				},
				{
					name: 'unit',
					type: 'string',
					description: 'Follows an absolute change, such as `kW`.'
				},
				{
					name: 'windows',
					type: '[string, string]',
					description: 'Current and prior window labels. Set, the pill opens a tooltip.'
				},
				{
					name: 'format',
					type: "'number' | 'currency' | 'percent'",
					default: "'number'",
					description: 'How figures are formatted in the tooltip and in an absolute change.'
				},
				{
					name: 'formatOptions',
					type: 'DeltaFormatOptions',
					description: 'Decimals, currency code and compact notation.'
				},
				{
					name: 'lowerIsBetter',
					type: 'boolean',
					default: 'false',
					description: 'Flips the color: a fall is good.'
				},
				{
					name: 'ref',
					type: 'HTMLSpanElement | null',
					default: 'null',
					description: 'The element. Bindable.'
				}
			]
		},
		{
			title: 'DeltaFormatOptions',
			rows: [
				{
					name: 'decimals',
					type: 'number',
					description: 'Fraction digits. Defaults: number 0, currency 0, percent 1.'
				},
				{
					name: 'currency',
					type: 'string',
					default: "'USD'",
					description: 'ISO 4217 code, used when `format` is `currency`.'
				},
				{
					name: 'compact',
					type: 'boolean',
					description: 'Compact notation: 27.7M instead of 27,700,000.'
				}
			]
		}
	]
};

export default docs;
