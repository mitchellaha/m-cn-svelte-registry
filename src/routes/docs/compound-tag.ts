import Icons from '../demos/compound-tag/icons.svelte';
import Intents from '../demos/compound-tag/intents.svelte';
import Interactive from '../demos/compound-tag/interactive.svelte';
import Removable from '../demos/compound-tag/removable.svelte';
import Shape from '../demos/compound-tag/shape.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/compound-tag';

const docs: ItemDocs = {
	lead: 'A key and value tag in two segments, with intents, sizes, icons and a remove button.',
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import { CompoundTag } from '#lib/components/ui/compound-tag/index.js';
</script>

<CompoundTag left="Status" intent="success">Healthy</CompoundTag>`
		}
	],
	features: [
		{
			title: 'Look',
			items: [
				'Key on the left in a stronger shade, value on the right in a lighter one',
				'Intents: `none`, `primary`, `success`, `warning`, `danger`',
				'`minimal` swaps the solid fill for a tint',
				'Sizes `default` and `lg`; `round` for pill ends'
			]
		},
		{
			title: 'Content',
			items: [
				'`left` is a string or a snippet',
				'`icon` before the key and `endIcon` after the value',
				'Long values truncate'
			]
		},
		{
			title: 'Behaviour',
			items: [
				'`onRemove` adds a remove button; it does not fire the tag click',
				'`interactive` gives it button role, hover styles, and Enter or Space to click',
				'`active` rings the tag and sets `aria-pressed` when `interactive`',
				'`fill` stretches it to the container width'
			]
		}
	],
	examples: [
		{
			id: 'intents',
			title: 'Intents',
			description: '`intent` sets the colour.',
			component: Intents,
			file: `${DIR}/intents.svelte`
		},
		{
			id: 'shape',
			title: 'Minimal, size and round',
			description: 'Props that change the look without changing the colour.',
			component: Shape,
			file: `${DIR}/shape.svelte`
		},
		{
			id: 'icons',
			title: 'Icons and key snippet',
			description: '`icon`, `endIcon`, and a snippet for `left`.',
			component: Icons,
			file: `${DIR}/icons.svelte`
		},
		{
			id: 'removable',
			title: 'Removable',
			description: '`onRemove` shows the remove button. Click it to try.',
			component: Removable,
			file: `${DIR}/removable.svelte`
		},
		{
			id: 'interactive',
			title: 'Interactive and fill',
			description: '`interactive` with `active` makes a toggle. `fill` takes the full width.',
			component: Interactive,
			file: `${DIR}/interactive.svelte`
		}
	],
	api: [
		{
			title: 'CompoundTag',
			description: 'Also accepts any `span` attribute.',
			rows: [
				{
					name: 'left',
					type: 'string | Snippet',
					description: 'The key, shown in the left segment.'
				},
				{
					name: 'children',
					type: 'Snippet',
					description: 'The value, shown in the right segment.'
				},
				{
					name: 'intent',
					type: "'none' | 'primary' | 'success' | 'warning' | 'danger'",
					default: "'none'",
					description: 'Colour.'
				},
				{
					name: 'minimal',
					type: 'boolean',
					default: 'false',
					description: 'Tinted, no solid fill.'
				},
				{ name: 'size', type: "'default' | 'lg'", default: "'default'", description: 'Tag size.' },
				{ name: 'round', type: 'boolean', default: 'false', description: 'Fully rounded ends.' },
				{
					name: 'fill',
					type: 'boolean',
					default: 'false',
					description: 'Stretch to the container; the value segment takes the extra room.'
				},
				{
					name: 'interactive',
					type: 'boolean',
					default: 'false',
					description: 'Hover and focus styles, pointer cursor, Enter and Space trigger `onclick`.'
				},
				{ name: 'active', type: 'boolean', default: 'false', description: 'Ring around the tag.' },
				{ name: 'icon', type: 'Component', description: 'Icon before the key.' },
				{ name: 'endIcon', type: 'Component', description: 'Icon after the value.' },
				{
					name: 'onRemove',
					type: '(event: MouseEvent) => void',
					description: 'Shows a remove button at the end when set.'
				},
				{
					name: 'removeLabel',
					type: 'string',
					default: "'Remove'",
					description: 'Accessible name of the remove button.'
				},
				{
					name: 'ref',
					type: 'HTMLSpanElement | null',
					default: 'null',
					description: 'The outer span. Bindable.'
				}
			]
		}
	]
};

export default docs;
