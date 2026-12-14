import Current from '../demos/feature-menu/current.svelte';
import Labels from '../demos/feature-menu/labels.svelte';
import Links from '../demos/feature-menu/links.svelte';
import Pinned from '../demos/feature-menu/pinned.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/feature-menu';

const docs: ItemDocs = {
	lead: 'A breadcrumb mega-menu: search, a module list, screen cards and a column of pinned screens.',
	setup: [
		{
			text: 'The item ships with `demo-data.ts`, the sample modules. Delete it once you pass your own.'
		}
	],
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import FeatureMenu from '#lib/components/feature-menu/feature-menu.svelte';
  import type { FeatureModule } from '#lib/components/feature-menu/types.js';

  const modules: FeatureModule[] = [
    { id: 'field', label: 'Field', screens: [{ id: 'logs', label: 'Daily logs' }] },
    { id: 'machines', label: 'Machines', screens: [{ id: 'fleet', label: 'Fleet' }] }
  ];

  let current = $state('logs');
  let pinned = $state<string[]>([]);
</script>

<FeatureMenu {modules} {current} bind:pinned onNavigate={(screen) => (current = screen.id)} />`
		}
	],
	features: [
		{
			title: 'Browsing',
			items: [
				'Modules on the left, the screens of the active module as cards',
				'Hover a module to switch to it after a short pause; click or focus switches at once',
				'Arrow keys, Home and End move between modules',
				'Below `md` the modules become a row of chips'
			]
		},
		{
			title: 'Search',
			items: [
				'One box searches screen names, descriptions and module names across all modules',
				"Opening the menu clears the search and jumps to the current screen's module"
			]
		},
		{
			title: 'Pinning',
			items: [
				'Pin or unpin a screen from its card',
				'Pinned screens list in a column, in pin order',
				'Pin buttons show on hover, and always on touch screens'
			]
		},
		{
			title: 'Navigation',
			items: [
				'Cards are links when `href` or `screen.href` gives a URL, buttons otherwise',
				'A plain click calls `onNavigate` and closes the menu',
				'Cmd, Ctrl, Shift, Alt or middle click opens the link and skips `onNavigate`'
			]
		}
	],
	examples: [
		{
			id: 'pinned',
			title: 'Pinned screens',
			description: "Bind `pinned` to keep the user's pins. Pin a card, then see the list change.",
			component: Pinned,
			file: `${DIR}/pinned.svelte`
		},
		{
			id: 'current',
			title: 'Current screen',
			description:
				'`current` is the id of the screen the user is on. The trigger shows its name and the menu opens on its module.',
			component: Current,
			file: `${DIR}/current.svelte`
		},
		{
			id: 'links',
			title: 'Links',
			description:
				'`href` builds a URL for each screen, so cards render as real links. `onNavigate` still handles plain clicks.',
			component: Links,
			file: `${DIR}/links.svelte`
		},
		{
			id: 'labels',
			title: 'Labels',
			description: 'Rename every string, including the pin button names.',
			component: Labels,
			file: `${DIR}/labels.svelte`
		}
	],
	api: [
		{
			title: 'FeatureMenu',
			description: 'Props marked bindable can be read back with `bind:`.',
			rows: [
				{ name: 'modules', type: 'FeatureModule[]', description: 'Modules and their screens.' },
				{
					name: 'pinned',
					type: 'string[]',
					default: '[]',
					description: 'Pinned screen ids, in pin order. Bindable.'
				},
				{ name: 'current', type: 'string', description: 'Id of the screen the user is on.' },
				{ name: 'open', type: 'boolean', default: 'false', description: 'Menu state. Bindable.' },
				{
					name: 'href',
					type: '(screen, module) => string | undefined',
					description: 'Builds a link for a screen. Falls back to `screen.href`.'
				},
				{
					name: 'onNavigate',
					type: '(screen, module) => void',
					description:
						'A screen was picked; the menu has closed. With a link, a plain click calls this instead of following it.'
				},
				{
					name: 'labels',
					type: 'Partial<FeatureMenuLabels>',
					description: 'Overrides for the default strings.'
				},
				{
					name: 'class',
					type: 'string',
					description:
						'Classes for the trigger. It also takes a bindable `ref` and the attributes of a `button`.'
				}
			]
		},
		{
			title: 'FeatureModule',
			rows: [
				{ name: 'id', type: 'string', description: 'Stable id.' },
				{ name: 'label', type: 'string', description: 'Name in the module list.' },
				{ name: 'icon', type: 'Component', description: 'Icon beside the name.' },
				{ name: 'screens', type: 'FeatureScreen[]', description: 'Screens in the module.' }
			]
		},
		{
			title: 'FeatureScreen',
			rows: [
				{ name: 'id', type: 'string', description: 'Stable id, used by `current` and `pinned`.' },
				{ name: 'label', type: 'string', description: 'Card title.' },
				{ name: 'description', type: 'string', description: 'Second line on the card.' },
				{ name: 'icon', type: 'Component', description: 'Icon on the card.' },
				{ name: 'href', type: 'string', description: 'Link target when no `href` builder is set.' }
			]
		}
	]
};

export default docs;
