import CustomClass from '../demos/icon-tile/custom-class.svelte';
import List from '../demos/icon-tile/list.svelte';
import Sizes from '../demos/icon-tile/sizes.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/icon-tile';

const docs: ItemDocs = {
	lead: 'A small bordered square that frames an icon, for row labels and lists.',
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import BoxIcon from '@lucide/svelte/icons/box';
  import { IconTile } from '#lib/components/ui/icon-tile/index.js';
</script>

<IconTile><BoxIcon /></IconTile>`
		}
	],
	features: [
		{
			title: 'Sizes',
			items: [
				'Three sizes: `sm` (24px), `default` (32px) and `lg` (40px)',
				'The icon inside is sized to match; you pass an unsized icon'
			]
		},
		{
			title: 'Styling',
			items: [
				'A `span` with a border, background and muted icon colour',
				'`iconTileVariants` is exported to style your own element the same way',
				'Any `span` attribute or `class` passes through'
			]
		}
	],
	examples: [
		{
			id: 'sizes',
			title: 'Sizes',
			description: '`size` is `sm`, `default` or `lg`.',
			component: Sizes,
			file: `${DIR}/sizes.svelte`
		},
		{
			id: 'list',
			title: 'In a list',
			description: 'A tile as the leading label of each row.',
			component: List,
			file: `${DIR}/list.svelte`
		},
		{
			id: 'custom-class',
			title: 'Custom class',
			description: '`class` overrides the shape and colours.',
			component: CustomClass,
			file: `${DIR}/custom-class.svelte`
		}
	],
	api: [
		{
			title: 'IconTile',
			description: 'Also accepts any `span` attribute.',
			rows: [
				{
					name: 'size',
					type: "'sm' | 'default' | 'lg'",
					default: "'default'",
					description: 'Tile and icon size.'
				},
				{ name: 'children', type: 'Snippet', description: 'The icon.' },
				{
					name: 'ref',
					type: 'HTMLSpanElement | null',
					default: 'null',
					description: 'The span element. Bindable.'
				}
			]
		}
	]
};

export default docs;
