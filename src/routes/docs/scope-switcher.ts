import Groups from '../demos/scope-switcher/groups.svelte';
import Labels from '../demos/scope-switcher/labels.svelte';
import Selection from '../demos/scope-switcher/selection.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/scope-switcher';

const docs: ItemDocs = {
	lead: 'A header chip that sets which projects the app shows, picked from a searchable two-pane popover.',
	setup: [
		{
			text: 'The item ships with `demo-data.ts`, the sample projects and groups. Delete it once you pass your own.'
		}
	],
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import ScopeSwitcher from '#lib/components/scope-switcher/scope-switcher.svelte';
  import type { ScopeItem } from '#lib/components/scope-switcher/types.js';

  const items: ScopeItem[] = [
    { id: 'p-101', code: '101', label: 'Yard overhead' },
    { id: 'p-214', code: '214', label: 'Harbor Street storm drain' }
  ];

  let selected = $state<string[]>([]);
</script>

<ScopeSwitcher {items} bind:selected />`
		}
	],
	features: [
		{
			title: 'Selection',
			items: [
				'An empty `selected` means everything is in scope',
				'Tick any number of items in the list',
				'The trigger shows the item, the group name, or a count like "3 selected"',
				'A count badge shows how many items are in scope'
			]
		},
		{
			title: 'Groups',
			items: [
				'Pick a group on the left to list only its items',
				'One click selects the whole group',
				'"Create new group" shows when you pass `onCreateGroup`'
			]
		},
		{
			title: 'Search and layout',
			items: [
				'Separate filter boxes for groups and items',
				'On phones the two panes become steps with a back button',
				'`compactOnMobile` shows only the icon and count below the `sm` breakpoint'
			]
		},
		{
			title: 'Text and icon',
			items: ['Every string is overridable through `labels`', 'Swap the trigger icon with `icon`']
		}
	],
	examples: [
		{
			id: 'selection',
			title: 'Selection',
			description:
				'Bind `selected` to read the picked ids. An empty list means all items, so start empty to show everything.',
			component: Selection,
			file: `${DIR}/selection.svelte`
		},
		{
			id: 'groups',
			title: 'Groups',
			description:
				'Pass `groups` to add the left list. Picking every item of a group shows its name on the trigger. `onCreateGroup` adds the create button.',
			component: Groups,
			file: `${DIR}/groups.svelte`
		},
		{
			id: 'labels',
			title: 'Labels and icon',
			description: 'Rename the strings and swap the icon for a different kind of scope.',
			component: Labels,
			file: `${DIR}/labels.svelte`
		}
	],
	api: [
		{
			title: 'ScopeSwitcher',
			description: 'Props marked bindable can be read back with `bind:`.',
			rows: [
				{ name: 'items', type: 'ScopeItem[]', description: 'Everything that can be in scope.' },
				{
					name: 'groups',
					type: 'ScopeGroup[]',
					default: '[]',
					description: 'Named lists of item ids.'
				},
				{
					name: 'selected',
					type: 'string[]',
					default: '[]',
					description: 'Selected item ids. Empty means everything is in scope. Bindable.'
				},
				{
					name: 'total',
					type: 'number',
					default: 'items.length',
					description: 'Count shown when nothing is selected.'
				},
				{
					name: 'open',
					type: 'boolean',
					default: 'false',
					description: 'Popover state. Bindable.'
				},
				{
					name: 'icon',
					type: 'Component',
					default: 'FolderKanbanIcon',
					description: 'Icon in the trigger.'
				},
				{
					name: 'labels',
					type: 'Partial<ScopeSwitcherLabels>',
					description: 'Overrides for the default strings.'
				},
				{
					name: 'onCreateGroup',
					type: '() => void',
					description: 'Shows the "Create new group" button. The popover closes, then this runs.'
				},
				{
					name: 'compactOnMobile',
					type: 'boolean',
					default: 'false',
					description:
						'Below `sm` the trigger shows only the icon and count. The label stays in the accessible name.'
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
			title: 'ScopeItem',
			rows: [
				{ name: 'id', type: 'string', description: 'Stable id.' },
				{ name: 'label', type: 'string', description: 'Name shown in the list.' },
				{
					name: 'code',
					type: 'string',
					description: 'Short code shown before the label, such as a job number.'
				}
			]
		},
		{
			title: 'ScopeGroup',
			rows: [
				{ name: 'id', type: 'string', description: 'Stable id.' },
				{ name: 'label', type: 'string', description: 'Name shown in the group list.' },
				{ name: 'itemIds', type: 'string[]', description: 'Ids of the items in the group.' }
			]
		}
	]
};

export default docs;
