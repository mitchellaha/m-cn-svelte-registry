import Actions from '../demos/side-panel/actions.svelte';
import Basic from '../demos/side-panel/basic.svelte';
import Bottom from '../demos/side-panel/bottom.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/side-panel';

const docs: ItemDocs = {
	lead: 'A panel that docks beside your page from 1024px wide and opens as a sheet below that.',
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import { SidePanel } from '#lib/components/ui/side-panel/index.js';

  let open = $state(false);
</script>

<div class="flex h-96">
  <main class="flex-1">...</main>
  <SidePanel bind:open title="Details" class="border-l">
    Panel content
  </SidePanel>
</div>`
		}
	],
	features: [
		{
			title: 'Layout',
			items: [
				'From 1024px it is an `aside` in the flow of your layout',
				'Below that, a right panel is a sheet and a bottom panel is a drawer you can swipe away',
				'`side="bottom"` docks below the page',
				'`docked` lets the parent decide instead of the screen width'
			]
		},
		{
			title: 'Header and body',
			items: [
				'Title, a close button, and an `actions` snippet before the close button',
				'`description` is read by screen readers',
				'The body scrolls; `bodyRef` gives you that element'
			]
		}
	],
	examples: [
		{
			id: 'basic',
			title: 'Basic',
			description:
				'Bind `open` and put the panel beside your content in a flex row. Give it a border class for the edge.',
			component: Basic,
			file: `${DIR}/basic.svelte`
		},
		{
			id: 'actions',
			title: 'Header actions',
			description:
				'The `actions` snippet adds buttons before the close button. `description` and `closeLabel` set the text read by screen readers.',
			component: Actions,
			file: `${DIR}/actions.svelte`
		},
		{
			id: 'bottom',
			title: 'Bottom panel',
			description:
				'`side="bottom"` docks below the page, with `height` as its size. Put it after the content in a column.',
			component: Bottom,
			file: `${DIR}/bottom.svelte`
		}
	],
	api: [
		{
			title: 'SidePanel',
			rows: [
				{ name: 'open', type: 'boolean', default: 'false', description: 'Bindable.' },
				{ name: 'title', type: 'string', description: 'Header text and the panel name.' },
				{
					name: 'description',
					type: 'string',
					description: 'Screen-reader description.'
				},
				{
					name: 'actions',
					type: 'Snippet',
					description: 'Buttons in the header, before the close button.'
				},
				{ name: 'children', type: 'Snippet', description: 'The panel body.' },
				{
					name: 'side',
					type: "'right' | 'bottom'",
					default: "'right'",
					description:
						'Edge it sits on. Below 1024px a right panel is a sheet and a bottom one a drawer.'
				},
				{
					name: 'width',
					type: 'string',
					default: "'22rem'",
					description: 'Width of a right panel, docked and as a sheet above 640px.'
				},
				{
					name: 'height',
					type: 'string',
					default: "'40%'",
					description:
						'Height of a bottom panel, docked (of its container) and as a sheet (of the screen).'
				},
				{
					name: 'docked',
					type: 'boolean',
					description:
						'Docked or overlay, decided by the parent. Unset, the panel docks from 1024px up.'
				},
				{
					name: 'closeLabel',
					type: 'string',
					default: "'Close'",
					description: 'Close button label.'
				},
				{
					name: 'bodyRef',
					type: 'HTMLElement | null',
					default: 'null',
					description: 'The scrolling body element. Null while closed. Bindable.'
				},
				{ name: 'class', type: 'string', description: 'Classes for the docked panel.' },
				{
					name: 'ref',
					type: 'HTMLElement | null',
					default: 'null',
					description:
						'Whichever root is showing: the docked panel, the sheet or the drawer. Null while closed. Bindable. Other attributes go to the same element.'
				}
			]
		}
	]
};

export default docs;
