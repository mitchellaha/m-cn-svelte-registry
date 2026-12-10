import Counts from '../demos/indicator/counts.svelte';
import Dots from '../demos/indicator/dots.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/indicator';

const docs: ItemDocs = {
	lead: 'A count or dot badge pinned to the corner of whatever you wrap.',
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import BellIcon from '@lucide/svelte/icons/bell';
  import { Indicator } from '#lib/components/ui/indicator/index.js';
</script>

<Indicator count={3} label="3 unread">
  <BellIcon class="size-4" />
</Indicator>`
		}
	],
	features: [
		{
			title: 'Badge',
			items: [
				'A number, or a plain dot with `dot`',
				'Counts above `max` read as `max+`',
				'A count of 0 or no count shows nothing, unless `dot` is set',
				'A ring in the page color keeps it clear of the content'
			]
		},
		{
			title: 'Tone and access',
			items: [
				'`destructive`, `primary` or `muted` tone',
				'`label` is read by screen readers; without it the mark is hidden from them'
			]
		}
	],
	examples: [
		{
			id: 'counts',
			title: 'Counts',
			description:
				'`count` shows a number. `max` caps it, so 128 with a max of 20 reads `20+`. A count of 0 hides the badge.',
			component: Counts,
			file: `${DIR}/counts.svelte`
		},
		{
			id: 'dots',
			title: 'Dots and tones',
			description: '`dot` shows a plain dot. `tone` picks its color.',
			component: Dots,
			file: `${DIR}/dots.svelte`
		}
	],
	api: [
		{
			title: 'Indicator',
			description: 'Other `span` attributes pass through to the wrapper.',
			rows: [
				{
					name: 'count',
					type: 'number',
					description: 'Number on the badge. 0 or unset hides it, unless `dot` is set.'
				},
				{
					name: 'max',
					type: 'number',
					default: '99',
					description: 'Counts above this show as `max+`.'
				},
				{ name: 'dot', type: 'boolean', default: 'false', description: 'A plain dot, no number.' },
				{
					name: 'tone',
					type: "'destructive' | 'primary' | 'muted'",
					default: "'destructive'",
					description: 'Color of the badge.'
				},
				{
					name: 'label',
					type: 'string',
					description: 'Screen-reader text for the mark, such as "3 unread".'
				},
				{ name: 'children', type: 'Snippet', description: 'What the badge sits on.' },
				{
					name: 'ref',
					type: 'HTMLSpanElement | null',
					default: 'null',
					description: 'The wrapper element. Bindable.'
				}
			]
		}
	]
};

export default docs;
