import Link from '../demos/status-badge/link.svelte';
import Mapped from '../demos/status-badge/mapped.svelte';
import Tones from '../demos/status-badge/tones.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/status-badge';

const docs: ItemDocs = {
	lead: 'A badge with five status tones: ok, warn, crit, idle and hold.',
	setup: [
		{
			text: 'Install adds ten colour tokens (`--ok`, `--ok-bg`, and the same for `warn`, `crit`, `idle` and `hold`) with light and dark values to your stylesheet. Edit them there to change the tones.'
		}
	],
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import { StatusBadge } from '#lib/components/ui/status-badge/index.js';
</script>

<StatusBadge tone="ok">On site</StatusBadge>`
		}
	],
	features: [
		{
			title: 'Tones',
			items: [
				'Five tones: `ok`, `warn`, `crit`, `idle` and `hold`',
				'`idle` is the default',
				'Each tone is a text colour on a tinted background, set apart for light and dark mode'
			]
		},
		{
			title: 'Built on Badge',
			items: [
				'Renders the outline `Badge` with a transparent border',
				'Gives a link when you pass `href`',
				'`statusBadgeVariants` is exported to style your own element the same way'
			]
		}
	],
	examples: [
		{
			id: 'tones',
			title: 'Tones',
			description: 'One badge per tone.',
			component: Tones,
			file: `${DIR}/tones.svelte`
		},
		{
			id: 'mapped',
			title: 'Map data to a tone',
			description: 'Keep a record from your own status to a `StatusBadgeTone`.',
			component: Mapped,
			file: `${DIR}/mapped.svelte`
		},
		{
			id: 'link',
			title: 'As a link',
			description: 'Passing `href` renders an anchor.',
			component: Link,
			file: `${DIR}/link.svelte`
		}
	],
	api: [
		{
			title: 'StatusBadge',
			description: 'Also accepts any anchor attribute.',
			rows: [
				{
					name: 'tone',
					type: "'ok' | 'warn' | 'crit' | 'idle' | 'hold'",
					default: "'idle'",
					description: 'Which colour pair to use.'
				},
				{ name: 'children', type: 'Snippet', description: 'The label.' },
				{
					name: 'ref',
					type: 'HTMLElement | null',
					default: 'null',
					description: 'The element. Bindable.'
				}
			]
		}
	]
};

export default docs;
