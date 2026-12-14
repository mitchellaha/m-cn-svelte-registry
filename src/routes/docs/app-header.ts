import Actions from '../demos/app-header/actions.svelte';
import Navigation from '../demos/app-header/navigation.svelte';
import Snippets from '../demos/app-header/snippets.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/app-header';

const docs: ItemDocs = {
	lead: 'A top bar with a scope switcher, a module breadcrumb with the feature menu, a search button and a user menu.',
	setup: [
		{
			text: 'It composes `scope-switcher`, `feature-menu` and `command-palette`, which install with it. The item ships with `demo-data.ts`, the sample data. Delete it once you pass your own.'
		}
	],
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import AppHeader from '#lib/components/app-header/app-header.svelte';
  import type { FeatureModule } from '#lib/components/feature-menu/types.js';
  import type { ScopeItem } from '#lib/components/scope-switcher/types.js';

  const scopeItems: ScopeItem[] = [{ id: 'p-101', label: 'Yard overhead' }];
  const modules: FeatureModule[] = [
    { id: 'field', label: 'Field', screens: [{ id: 'logs', label: 'Daily logs' }] }
  ];

  let current = $state('logs');
</script>

<AppHeader
  {scopeItems}
  {modules}
  {current}
  user={{ name: 'Sam Rivera' }}
  onNavigate={(screen) => (current = screen.id)}
/>`
		}
	],
	features: [
		{
			title: 'Parts',
			items: [
				'Scope switcher at the left, with an optional brand before it',
				'Breadcrumb: the current module, then the feature menu',
				'Search button that opens the command palette',
				'Avatar menu with name, email, profile and sign out'
			]
		},
		{
			title: 'One set of modules',
			items: [
				'`modules` feeds both the feature menu and the command palette',
				'`onNavigate` handles a pick anywhere in the header',
				'Without `onNavigate`, a palette pick goes to the screen URL',
				'Clicking the module name goes to its first screen'
			]
		},
		{
			title: 'Responsive',
			items: [
				'The brand shows from `sm`, the module crumb from `md`',
				'The wide search button shows from `lg`; below it an icon button takes over',
				'The scope switcher trigger shrinks to icon and count on phones'
			]
		},
		{
			title: 'Slots',
			items: [
				'`brand` for a logo or name',
				'`end` for buttons before the user menu, such as a theme toggle',
				'`userMenu` for extra items between profile and sign out'
			]
		}
	],
	examples: [
		{
			id: 'navigation',
			title: 'Scope, pins and current screen',
			description:
				'Bind `scope` and `pinned`, and set `current` from `onNavigate`. The palette key is set to L here.',
			component: Navigation,
			file: `${DIR}/navigation.svelte`
		},
		{
			id: 'actions',
			title: 'Palette actions',
			description:
				'`actions` adds commands to the palette and `onAction` receives them. `bind:paletteOpen` reads or sets the dialog.',
			component: Actions,
			file: `${DIR}/actions.svelte`
		},
		{
			id: 'snippets',
			title: 'Brand, end and user menu',
			description:
				'The `brand`, `end` and `userMenu` snippets. `onProfile` and `onSignOut` add their menu items.',
			component: Snippets,
			file: `${DIR}/snippets.svelte`
		}
	],
	api: [
		{
			title: 'AppHeader',
			description: 'Props marked bindable can be read back with `bind:`.',
			rows: [
				{ name: 'scopeItems', type: 'ScopeItem[]', description: 'Items for the scope switcher.' },
				{
					name: 'scopeGroups',
					type: 'ScopeGroup[]',
					default: '[]',
					description: 'Groups for the scope switcher.'
				},
				{
					name: 'scope',
					type: 'string[]',
					default: '[]',
					description: 'Selected scope ids. Empty means everything. Bindable.'
				},
				{
					name: 'scopeTotal',
					type: 'number',
					default: 'scopeItems.length',
					description: 'Count shown when nothing is selected.'
				},
				{
					name: 'scopeIcon',
					type: 'Component',
					description: 'Icon in the scope switcher trigger.'
				},
				{
					name: 'modules',
					type: 'FeatureModule[]',
					description: 'Modules and screens for the feature menu and the palette.'
				},
				{
					name: 'pinned',
					type: 'string[]',
					default: '[]',
					description: 'Pinned screen ids. Bindable.'
				},
				{ name: 'current', type: 'string', description: 'Id of the screen the user is on.' },
				{
					name: 'actions',
					type: 'CommandPaletteAction[]',
					default: '[]',
					description: 'Extra commands for the palette.'
				},
				{ name: 'user', type: 'AppHeaderUser', description: 'Name, email, avatar and initials.' },
				{
					name: 'href',
					type: '(screen, module) => string | undefined',
					description: 'Builds a link for a screen. Falls back to `screen.href`.'
				},
				{
					name: 'onNavigate',
					type: '(screen, module) => void',
					description: 'A screen was picked anywhere in the header.'
				},
				{
					name: 'onAction',
					type: '(action: CommandPaletteAction) => void',
					description: 'A palette action was picked.'
				},
				{
					name: 'onCreateGroup',
					type: '() => void',
					description: 'Shows "Create new group" in the scope switcher.'
				},
				{
					name: 'onProfile',
					type: '() => void',
					description: 'Adds the Profile item to the user menu.'
				},
				{
					name: 'onSignOut',
					type: '() => void',
					description: 'Adds the Sign out item to the user menu.'
				},
				{
					name: 'shortcut',
					type: 'string | false',
					default: "'k'",
					description: 'Palette key, used with Cmd or Ctrl. `false` turns it off.'
				},
				{
					name: 'paletteOpen',
					type: 'boolean',
					default: 'false',
					description: 'Palette state. Bindable.'
				},
				{ name: 'brand', type: 'Snippet', description: 'Logo or product name at the far left.' },
				{ name: 'end', type: 'Snippet', description: 'Buttons before the user menu.' },
				{
					name: 'userMenu',
					type: 'Snippet',
					description: 'Items between profile and sign out.'
				},
				{
					name: 'scopeLabels',
					type: 'Partial<ScopeSwitcherLabels>',
					description: 'Strings for the scope switcher.'
				},
				{
					name: 'featureMenuLabels',
					type: 'Partial<FeatureMenuLabels>',
					description: 'Strings for the feature menu.'
				},
				{
					name: 'commandPaletteLabels',
					type: 'Partial<CommandPaletteLabels>',
					description: 'Strings for the palette.'
				},
				{
					name: 'labels',
					type: 'Partial<AppHeaderLabels>',
					description: 'Search button, account menu, profile and sign out strings.'
				},
				{
					name: 'class',
					type: 'string',
					description:
						'Classes for the header. It also takes a bindable `ref` and the attributes of a `header`.'
				}
			]
		},
		{
			title: 'AppHeaderUser',
			rows: [
				{ name: 'name', type: 'string', description: 'Shown in the user menu.' },
				{ name: 'email', type: 'string', description: 'Shown under the name.' },
				{ name: 'avatar', type: 'string', description: 'Image URL.' },
				{
					name: 'initials',
					type: 'string',
					description: 'Avatar fallback. Defaults to the first letters of the name.'
				}
			]
		}
	]
};

export default docs;
