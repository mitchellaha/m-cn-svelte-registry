import Aside from '../demos/avatar-label/aside.svelte';
import Initials from '../demos/avatar-label/initials.svelte';
import Presence from '../demos/avatar-label/presence.svelte';
import Sizes from '../demos/avatar-label/sizes.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/avatar-label';

const docs: ItemDocs = {
	lead: 'An avatar beside a name, with an optional second line and presence dot.',
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import { AvatarLabel } from '#lib/components/ui/avatar-label/index.js';
</script>

<AvatarLabel name="Ada King" description="Finance lead" presence="online" />`
		}
	],
	features: [
		{
			title: 'Avatar',
			items: [
				'Four sizes: `xs` (20px), `sm`, `default` and `lg`',
				'Shows `src` when set; the initials show without it or while it loads',
				'Initials come from the first and last word of `name`, or from `initials`',
				'The fallback colour is picked from the name, so one name always gets one colour'
			]
		},
		{
			title: 'Text',
			items: [
				'`description` adds a second line under the name',
				'An `aside` snippet sits after the name on the same line',
				'Long text is truncated'
			]
		},
		{
			title: 'Presence',
			items: [
				'A dot on the avatar: `online`, `away`, `busy` or `offline`',
				'Screen readers get the status as text'
			]
		}
	],
	examples: [
		{
			id: 'sizes',
			title: 'Sizes',
			description: 'Set `size` to `xs`, `sm`, `default` or `lg`.',
			component: Sizes,
			file: `${DIR}/sizes.svelte`
		},
		{
			id: 'presence',
			title: 'Presence',
			description: 'Set `presence` to draw a status dot on the avatar.',
			component: Presence,
			file: `${DIR}/presence.svelte`
		},
		{
			id: 'initials',
			title: 'Initials',
			description: 'The initials come from `name`. Pass `initials` to replace them.',
			component: Initials,
			file: `${DIR}/initials.svelte`
		},
		{
			id: 'aside',
			title: 'Aside',
			description: 'The `aside` snippet renders after the name, for a badge or a count.',
			component: Aside,
			file: `${DIR}/aside.svelte`
		}
	],
	api: [
		{
			title: 'AvatarLabel',
			description: 'Other props go to the outer `div`.',
			rows: [
				{
					name: 'name',
					type: 'string',
					description: 'The name shown, and the source of the initials.'
				},
				{ name: 'description', type: 'string', description: 'A second line, such as a role.' },
				{
					name: 'src',
					type: 'string',
					description: 'Image URL. Without it, or while it loads, the initials show.'
				},
				{
					name: 'initials',
					type: 'string',
					description: 'Overrides the initials taken from `name`.'
				},
				{
					name: 'size',
					type: "'xs' | 'sm' | 'default' | 'lg'",
					default: "'default'",
					description: '`xs` is a 20px avatar, for a second line in a dense row.'
				},
				{
					name: 'presence',
					type: "'online' | 'away' | 'busy' | 'offline'",
					description: 'A status dot on the avatar.'
				},
				{
					name: 'aside',
					type: 'Snippet',
					description: 'Shown after the name on the same line, such as a count badge.'
				},
				{
					name: 'ref',
					type: 'HTMLDivElement | null',
					default: 'null',
					description: 'The outer element. Bindable.'
				}
			]
		}
	]
};

export default docs;
