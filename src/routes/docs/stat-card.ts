import Filter from '../demos/stat-card/filter.svelte';
import Tones from '../demos/stat-card/tones.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/stat-card';

const docs: ItemDocs = {
	lead: 'A small card with a label, a figure and a color, which can also act as a filter button.',
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import { StatCard } from '#lib/components/ui/stat-card/index.js';
</script>

<StatCard label="Open" tone="sky" count="12 orders" value="$18,420" caption="Due this week" />`
		}
	],
	features: [
		{
			title: 'Content',
			items: [
				'A dot and `label` on top, the `value` below, an optional `caption`',
				'A tinted `count` tag at the top right',
				'Six tones: `neutral`, `red`, `amber`, `violet`, `emerald`, `sky`',
				'You format `value`; the card shows it as text'
			]
		},
		{
			title: 'As a button',
			items: [
				'With `onclick` the card becomes a `button` with hover and focus styles',
				'`active` marks it pressed with `aria-pressed` and a ring',
				'Without `onclick` it is a plain `div`'
			]
		}
	],
	examples: [
		{
			id: 'tones',
			title: 'Tones',
			description: '`tone` colors the dot and the count tag. `count` and `caption` are optional.',
			component: Tones,
			file: `${DIR}/tones.svelte`
		},
		{
			id: 'filter',
			title: 'Filter cards',
			description:
				'Pass `onclick` and `active` to use the cards as filters. Pressing the active card again clears it.',
			component: Filter,
			file: `${DIR}/filter.svelte`
		}
	],
	api: [
		{
			title: 'StatCard',
			description: 'Other element attributes pass through.',
			rows: [
				{ name: 'label', type: 'string', description: 'Name of the figure, beside the dot.' },
				{ name: 'value', type: 'string', description: 'The figure, already formatted.' },
				{ name: 'caption', type: 'string', description: 'A line under the figure.' },
				{
					name: 'count',
					type: 'string',
					description: 'A tinted tag at the top right, such as "6 invoices".'
				},
				{
					name: 'tone',
					type: "'neutral' | 'red' | 'amber' | 'violet' | 'emerald' | 'sky'",
					default: "'neutral'",
					description: 'Color of the dot and the count tag.'
				},
				{
					name: 'active',
					type: 'boolean',
					description:
						'Marks a clickable card as pressed (`aria-pressed`). Leave unset for a plain action button.'
				},
				{
					name: 'onclick',
					type: 'MouseEventHandler',
					description: 'Set, the card is a button.'
				},
				{
					name: 'ref',
					type: 'HTMLElement | null',
					default: 'null',
					description: 'The element. Bindable.'
				}
			]
		}
	]
};

export default docs;
