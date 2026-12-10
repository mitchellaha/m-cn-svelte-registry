import Basic from '../demos/copy-button/basic.svelte';
import Timeout from '../demos/copy-button/timeout.svelte';
import Variants from '../demos/copy-button/variants.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/copy-button';

const docs: ItemDocs = {
	lead: 'A button that copies text to the clipboard and shows a check mark for a moment.',
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import { CopyButton } from '#lib/components/ui/copy-button/index.js';
</script>

<CopyButton value="npm i bits-ui" />`
		}
	],
	features: [
		{
			title: 'Behaviour',
			items: [
				'Writes `value` with `navigator.clipboard.writeText` on click',
				'Swaps the copy icon for a check mark, then swaps back after `timeout`',
				'Does nothing if the clipboard is unavailable or the write fails'
			]
		},
		{
			title: 'Look',
			items: [
				'Built on `Button`: every `variant`, `size` and button prop works',
				'Defaults to the ghost variant and the `icon-sm` size',
				'`aria-label` reads "Copy", then "Copied"'
			]
		}
	],
	examples: [
		{
			id: 'basic',
			title: 'Basic',
			description: 'Put it next to the text it copies.',
			component: Basic,
			file: `${DIR}/basic.svelte`
		},
		{
			id: 'variants',
			title: 'Variants and sizes',
			description: 'Props pass through to `Button`.',
			component: Variants,
			file: `${DIR}/variants.svelte`
		},
		{
			id: 'timeout',
			title: 'Timeout',
			description: '`timeout` sets how long the check mark shows, in milliseconds.',
			component: Timeout,
			file: `${DIR}/timeout.svelte`
		}
	],
	api: [
		{
			title: 'CopyButton',
			description: 'Also accepts the props of `Button`, except `href`.',
			rows: [
				{ name: 'value', type: 'string', description: 'The text to copy.' },
				{
					name: 'timeout',
					type: 'number',
					default: '1500',
					description: 'Milliseconds the check mark shows.'
				},
				{
					name: 'variant',
					type: 'ButtonVariant',
					default: "'ghost'",
					description: 'Button variant.'
				},
				{ name: 'size', type: 'ButtonSize', default: "'icon-sm'", description: 'Button size.' },
				{
					name: 'ref',
					type: 'HTMLButtonElement | null',
					default: 'null',
					description: 'The button element. Bindable.'
				}
			]
		}
	]
};

export default docs;
