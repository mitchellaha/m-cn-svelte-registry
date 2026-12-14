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
  import * as StatCard from '#lib/components/ui/stat-card/index.js';
</script>

<StatCard.Root tone="sky">
  <StatCard.Header>
    <StatCard.Title>Open</StatCard.Title>
    <StatCard.Count>12 orders</StatCard.Count>
  </StatCard.Header>
  <StatCard.Value>$18,420</StatCard.Value>
  <StatCard.Description>Due this week</StatCard.Description>
</StatCard.Root>`
		}
	],
	features: [
		{
			title: 'Content',
			items: [
				'Built from parts: leave one out, or put your own markup between them',
				'`Title` has a dot in the tone, and `Count` is a tinted tag at the top right',
				'Six tones: `neutral`, `red`, `amber`, `violet`, `emerald`, `sky`',
				'You format the figure; `Value` shows it'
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
			description:
				'`tone` on `Root` colors the dot and the count. `Count` and `Description` are optional.',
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
			title: 'Root',
			description: "Every part takes `class`, a bindable `ref` and its element's attributes.",
			rows: [
				{
					name: 'tone',
					type: "'neutral' | 'red' | 'amber' | 'violet' | 'emerald' | 'sky'",
					default: "'neutral'",
					description: 'Color of the dot and the count.'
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
					description: 'Set, the card is a `button`. Put no other button or link inside it.'
				}
			]
		},
		{
			title: 'Parts',
			description: 'All are a `span`, so they may sit in a button.',
			rows: [
				{ name: 'Header', type: 'span', description: 'The top row, for `Title` and `Count`.' },
				{
					name: 'Title',
					type: 'span',
					description: 'Name of the figure, after a dot in the tone.'
				},
				{
					name: 'Count',
					type: 'span',
					description: 'A tinted tag at the right, such as "6 invoices".'
				},
				{ name: 'Value', type: 'span', description: 'The figure, already formatted.' },
				{
					name: 'Description',
					type: 'span',
					description: 'One line under the figure. It truncates.'
				}
			]
		}
	]
};

export default docs;
