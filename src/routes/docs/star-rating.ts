import Basic from '../demos/star-rating/basic.svelte';
import Half from '../demos/star-rating/half.svelte';
import States from '../demos/star-rating/states.svelte';
import Styled from '../demos/star-rating/styled.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/star-rating';

const docs: ItemDocs = {
	lead: 'A star rating input on the Bits UI RatingGroup, with half stars, readonly and disabled states.',
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import * as StarRating from '#lib/components/ui/star-rating/index.js';

  let value = $state(3);
</script>

<StarRating.Root bind:value>
  {#snippet children({ items })}
    {#each items as item (item.index)}
      <StarRating.Star {...item} />
    {/each}
  {/snippet}
</StarRating.Root>`
		}
	],
	features: [
		{
			title: 'Input',
			items: [
				'Click or use the arrow keys to set the value',
				'`allowHalf` lets a click land on half a star',
				'Hover previews the value (turn off with `hoverPreview`)',
				'`name` adds a hidden input for form submission'
			]
		},
		{
			title: 'States',
			items: ['`readonly` shows a value without letting it change', '`disabled` dims the stars']
		},
		{
			title: 'Parts',
			items: [
				'`Root` is the Bits UI `RatingGroup.Root`; its `children` snippet receives `items`',
				'`Star` draws one star from `index` and `state`',
				'Size and colour come from the `class` you give `Star`'
			]
		},
		{
			title: 'Source',
			items: ['From shadcn-svelte-extras by Aidan Bleser (MIT); import paths changed']
		}
	],
	examples: [
		{
			id: 'basic',
			title: 'Basic',
			description: 'Bind `value`. The `children` snippet gets one entry per star in `items`.',
			component: Basic,
			file: `${DIR}/basic.svelte`
		},
		{
			id: 'half',
			title: 'Half stars',
			description: '`allowHalf` accepts values like 3.5.',
			component: Half,
			file: `${DIR}/half.svelte`
		},
		{
			id: 'states',
			title: 'Readonly and disabled',
			description: 'Both stop input. Disabled also dims the stars.',
			component: States,
			file: `${DIR}/states.svelte`
		},
		{
			id: 'styled',
			title: 'Size, colour and count',
			description: '`max` sets the number of stars. `class` on `Star` sets size and colour.',
			component: Styled,
			file: `${DIR}/styled.svelte`
		}
	],
	api: [
		{
			title: 'StarRating.Root',
			description: 'Wraps `RatingGroup.Root` from Bits UI, so its other props work too.',
			rows: [
				{
					name: 'value',
					type: 'number',
					default: '0',
					description: 'The current rating. Bindable.'
				},
				{ name: 'max', type: 'number', default: '5', description: 'Number of stars.' },
				{ name: 'min', type: 'number', default: '0', description: 'Lowest rating.' },
				{
					name: 'allowHalf',
					type: 'boolean',
					default: 'false',
					description: 'Allow half-star values.'
				},
				{
					name: 'readonly',
					type: 'boolean',
					default: 'false',
					description: 'Show the value without allowing changes.'
				},
				{ name: 'disabled', type: 'boolean', default: 'false', description: 'Disable the input.' },
				{
					name: 'orientation',
					type: "'horizontal' | 'vertical'",
					default: "'horizontal'",
					description: 'Sets which arrow keys move.'
				},
				{
					name: 'hoverPreview',
					type: 'boolean',
					default: 'true',
					description: 'Preview the value on hover. Ignored for touch.'
				},
				{
					name: 'name',
					type: 'string',
					description: 'Adds a hidden input so the rating submits with a form.'
				},
				{
					name: 'onValueChange',
					type: '(value: number) => void',
					description: 'Called when the value changes.'
				},
				{
					name: 'children',
					type: 'Snippet<[{ items: { index: number; state: StarState }[] }]>',
					description: 'Render one `Star` per entry in `items`.'
				}
			]
		},
		{
			title: 'StarRating.Star',
			rows: [
				{ name: 'index', type: 'number', description: 'Position of the star, from 0.' },
				{
					name: 'state',
					type: "'active' | 'partial' | 'inactive'",
					description: 'Filled, half filled or empty.'
				},
				{ name: 'class', type: 'string', description: 'Size and colour classes.' }
			]
		}
	]
};

export default docs;
