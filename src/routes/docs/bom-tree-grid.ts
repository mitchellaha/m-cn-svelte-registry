import Basic from '../demos/bom-tree-grid/basic.svelte';
import Expanded from '../demos/bom-tree-grid/expanded.svelte';
import Rollup from '../demos/bom-tree-grid/rollup.svelte';
import Supply from '../demos/bom-tree-grid/supply.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/bom-tree-grid';

const docs: ItemDocs = {
	lead: 'A bill of materials as an expandable tree, with costs, lead times and supply risk rolled up to every assembly.',
	setup: [
		{
			text: 'The item ships with `demo-data.ts`, a sample bill. Delete it once the grid reads your own parts.'
		}
	],
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import BomTreeGrid from '#lib/components/bom-tree-grid/bom-tree-grid.svelte';
  import type { BomNode } from '#lib/components/bom-tree-grid/types.js';

  const data: BomNode[] = [
    {
      id: 'sys-1',
      name: 'Drive System',
      number: 'SYS-1',
      icon: 'settings',
      qty: 1,
      children: [
        {
          id: 'prt-1',
          name: 'Chain',
          number: 'PRT-1',
          icon: 'cable',
          qty: 1,
          unitCost: 18.95,
          leadTimeDays: 54,
          supply: 'long-lead'
        }
      ]
    }
  ];
</script>

<BomTreeGrid {data} product="Cargo bike" />`
		}
	],
	features: [
		{
			title: 'Roll-up',
			items: [
				'Only parts carry cost, lead time and supply',
				'An assembly costs its quantity times the sum of its children',
				'An assembly takes the longest lead time and the worst supply below it',
				'The footer shows the build cost and the critical path in days'
			]
		},
		{
			title: 'Tree',
			items: [
				'Expand and collapse each assembly',
				'A depth menu opens the tree to a chosen level',
				'Searching by name or number opens every match, then restores your open rows',
				'Each assembly shows its share of the build cost as a ring'
			]
		},
		{
			title: 'Columns',
			items: [
				'Sort by any column except actions',
				'Filter by supply status from the Supply menu',
				'The Display menu sets density, a second line under each part, and which columns show',
				'A row menu per part with View part and Copy number'
			]
		},
		{
			title: 'Flags',
			items: [
				'Supply shows as a badge: stocked, single source, long lead or shortage',
				'Lead times equal to the critical path are highlighted'
			]
		}
	],
	examples: [
		{
			id: 'basic',
			title: 'Basic',
			description: 'Two systems from the sample bill, with the first one open.',
			component: Basic,
			file: `${DIR}/basic.svelte`
		},
		{
			id: 'expanded',
			title: 'Open on load',
			description: 'Pass `true` to `defaultExpanded` to open every assembly.',
			component: Expanded,
			file: `${DIR}/expanded.svelte`
		},
		{
			id: 'rollup',
			title: 'Roll-up',
			description:
				'Cost, lead time and supply are set on the parts only. The assembly totals them.',
			component: Rollup,
			file: `${DIR}/rollup.svelte`
		},
		{
			id: 'supply',
			title: 'Supply status',
			description: 'One part per status. The assembly takes the worst one.',
			component: Supply,
			file: `${DIR}/supply.svelte`
		}
	],
	api: [
		{
			title: 'BomTreeGrid',
			rows: [
				{
					name: 'data',
					type: 'BomNode[]',
					description: 'The top-level nodes. Each may hold `children`.'
				},
				{
					name: 'product',
					type: 'string',
					default: "'Meridian C2 Cargo'",
					description: 'Name shown in the footer row.'
				},
				{
					name: 'defaultExpanded',
					type: 'true | Record<string, boolean>',
					default: 'true',
					description:
						'Rows open on load: `true` for all, or a map of node id to `true`. After load the toolbar and row toggles own it.'
				},
				{
					name: 'class',
					type: 'string',
					description:
						'Classes on the root. The root also takes a bindable `ref` and the attributes of a div.'
				}
			]
		},
		{
			title: 'BomNode',
			description: 'Authored input. Only leaves carry cost, lead time and supply.',
			rows: [
				{ name: 'id', type: 'string', description: 'Unique id.' },
				{ name: 'name', type: 'string', description: 'Part or assembly name.' },
				{ name: 'number', type: 'string', description: 'Part number.' },
				{
					name: 'icon',
					type: 'BomIcon',
					description:
						"Icon key, such as 'settings', 'layers' or 'battery'. See `types.ts` for the list."
				},
				{ name: 'qty', type: 'number', description: 'Quantity per parent.' },
				{
					name: 'unitCost',
					type: 'number',
					description: 'Cost of one unit. Leaves only; an assembly derives its cost.'
				},
				{
					name: 'leadTimeDays',
					type: 'number',
					description: 'Lead time in days. Leaves only.'
				},
				{
					name: 'supply',
					type: "'stocked' | 'single-source' | 'long-lead' | 'shortage'",
					default: "'stocked'",
					description: 'Supply status. Leaves only.'
				},
				{
					name: 'children',
					type: 'BomNode[]',
					description: 'Child nodes, which make this an assembly.'
				}
			]
		}
	]
};

export default docs;
