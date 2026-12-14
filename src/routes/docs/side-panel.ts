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
  import * as SidePanel from '#lib/components/ui/side-panel/index.js';

  let open = $state(false);
</script>

<div class="flex h-96">
  <main class="flex-1">...</main>
  <SidePanel.Root bind:open class="border-l">
    <SidePanel.Header>
      <SidePanel.Title>Details</SidePanel.Title>
      <SidePanel.Close />
    </SidePanel.Header>
    <SidePanel.Content>Panel content</SidePanel.Content>
  </SidePanel.Root>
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
			title: 'Parts',
			items: [
				'`Header` holds the `Title`, any buttons of your own, and `Close`',
				'`Description` is read by screen readers only',
				'`Content` scrolls; its `ref` is a target for content from elsewhere'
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
				'Put buttons between `Title` and `Close`. `Description`, and an `aria-label` on `Close`, set the text read by screen readers.',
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
			title: 'Root',
			rows: [
				{ name: 'open', type: 'boolean', default: 'false', description: 'Bindable.' },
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
				{ name: 'class', type: 'string', description: 'Classes for the docked panel.' },
				{
					name: 'ref',
					type: 'HTMLElement | null',
					default: 'null',
					description:
						'Whichever root is showing: the docked panel, the sheet or the drawer. Null while closed. Bindable. Other attributes go to the same element.'
				}
			]
		},
		{
			title: 'Parts',
			description:
				"Each takes `class`, a bindable `ref` and its element's attributes. `useSidePanel()` gives a part of your own the `layout` and `close()`.",
			rows: [
				{
					name: 'Header',
					type: 'div',
					description: 'The bar at the top, for the parts below and your own buttons.'
				},
				{
					name: 'Title',
					type: 'h2',
					description: 'Names the panel. Always include one, or pass `aria-label` to `Root`.'
				},
				{
					name: 'Description',
					type: 'p',
					description: 'What the panel is for. Read by screen readers only.'
				},
				{
					name: 'Close',
					type: 'Button',
					description:
						'Closes the panel. Takes the props of `Button`. Its name is "Close" unless you pass `aria-label`; children replace the icon. Call `preventDefault()` in `onclick` to keep it open.'
				},
				{
					name: 'Content',
					type: 'div',
					description: 'The body, which scrolls. Its `ref` is null while the panel is closed.'
				}
			]
		}
	]
};

export default docs;
