import Actions from '../demos/command-palette/actions.svelte';
import Labels from '../demos/command-palette/labels.svelte';
import Shortcut from '../demos/command-palette/shortcut.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/command-palette';

const docs: ItemDocs = {
	lead: 'A Cmd or Ctrl+K dialog that searches screens and actions and tells you what was picked.',
	setup: [
		{
			text: 'The item ships with `demo-data.ts`, the sample screens and actions. Delete it once you pass your own.'
		}
	],
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import CommandPalette from '#lib/components/command-palette/command-palette.svelte';
  import type { CommandPaletteData } from '#lib/components/command-palette/types.js';

  const data: CommandPaletteData = {
    modules: [{ id: 'field', label: 'Field', screens: [{ id: 'logs', label: 'Daily logs' }] }],
    actions: [{ id: 'new-log', label: 'Start a daily log' }]
  };
</script>

<CommandPalette {data} onSelect={(selection) => console.log(selection)} />`
		}
	],
	features: [
		{
			title: 'Search',
			items: [
				'Screens list with their module name; actions list in their own group',
				'Matches the label, the module name and `keywords`',
				'Empty state when nothing matches'
			]
		},
		{
			title: 'Shortcut',
			items: [
				'Cmd+K on Apple platforms, Ctrl+K elsewhere',
				'Change the key with `shortcut`, or pass `false` to turn it off',
				'The listener is added on mount and removed on destroy',
				'It runs first, so a page shortcut on the same key stands down'
			]
		},
		{
			title: 'Selection',
			items: [
				"`onSelect` gets `{ type: 'screen', screen, module }` or `{ type: 'action', action }`",
				'The dialog closes before `onSelect` runs',
				'A `shortcut` field on an action is a display hint only'
			]
		},
		{
			title: 'Text',
			items: ['Title, description, placeholder, empty text and group names come from `labels`']
		}
	],
	examples: [
		{
			id: 'actions',
			title: 'Screens and actions',
			description:
				'`onSelect` tells screens from actions. This one has no shortcut, so a button opens it through `bind:open`.',
			component: Actions,
			file: `${DIR}/actions.svelte`
		},
		{
			id: 'shortcut',
			title: 'Shortcut key',
			description: 'Set `shortcut` to another key. The modifier stays Cmd or Ctrl.',
			component: Shortcut,
			file: `${DIR}/shortcut.svelte`
		},
		{
			id: 'labels',
			title: 'Labels',
			description: 'Rename the dialog title, placeholder, empty text and group headings.',
			component: Labels,
			file: `${DIR}/labels.svelte`
		}
	],
	api: [
		{
			title: 'CommandPalette',
			description: 'Props marked bindable can be read back with `bind:`.',
			rows: [
				{
					name: 'data',
					type: 'CommandPaletteData',
					description: 'The modules with their screens, and optional actions.'
				},
				{
					name: 'open',
					type: 'boolean',
					default: 'false',
					description: 'Dialog state. Bindable.'
				},
				{
					name: 'onSelect',
					type: '(selection: CommandPaletteSelection) => void',
					description: 'A row was picked.'
				},
				{
					name: 'shortcut',
					type: 'string | false',
					default: "'k'",
					description: 'Key that toggles the palette with Cmd or Ctrl. `false` turns it off.'
				},
				{
					name: 'labels',
					type: 'Partial<CommandPaletteLabels>',
					description: 'Overrides for the default strings.'
				},
				{ name: 'class', type: 'string', description: 'Classes for the dialog.' }
			]
		},
		{
			title: 'CommandPaletteData',
			rows: [
				{
					name: 'modules',
					type: 'CommandPaletteModule[]',
					description: 'Each has `id`, `label`, optional `icon` and `screens`.'
				},
				{
					name: 'actions',
					type: 'CommandPaletteAction[]',
					description: 'Commands that are not screens.'
				}
			]
		},
		{
			title: 'CommandPaletteScreen',
			rows: [
				{ name: 'id', type: 'string', description: 'Stable id.' },
				{ name: 'label', type: 'string', description: 'Row text.' },
				{
					name: 'description',
					type: 'string',
					description: 'Kept on the type; the row does not show it.'
				},
				{ name: 'icon', type: 'Component', description: 'Icon at the start of the row.' },
				{ name: 'href', type: 'string', description: 'Kept on the type for your `onSelect`.' },
				{ name: 'keywords', type: 'string[]', description: 'Extra words the search matches.' }
			]
		},
		{
			title: 'CommandPaletteAction',
			rows: [
				{ name: 'id', type: 'string', description: 'Stable id.' },
				{ name: 'label', type: 'string', description: 'Row text.' },
				{ name: 'icon', type: 'Component', description: 'Icon at the start of the row.' },
				{
					name: 'shortcut',
					type: 'string',
					description: 'Display-only hint at the end of the row, such as "N".'
				},
				{ name: 'keywords', type: 'string[]', description: 'Extra words the search matches.' }
			]
		}
	]
};

export default docs;
