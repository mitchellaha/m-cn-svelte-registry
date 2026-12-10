<script lang="ts">
	import BomTreeGrid from '$lib/registry/blocks/bom-tree-grid/bom-tree-grid.svelte';
	import type { BomNode } from '$lib/registry/blocks/bom-tree-grid/types.js';

	// Only the parts carry cost, lead time and supply. The assembly rolls them up.
	const data: BomNode[] = [
		{
			id: 'kit',
			name: 'Light Kit',
			number: 'KIT-1',
			icon: 'box',
			qty: 2,
			children: [
				{
					id: 'lamp',
					name: 'Lamp',
					number: 'PRT-1',
					icon: 'flame',
					qty: 1,
					unitCost: 12.5,
					leadTimeDays: 14,
					supply: 'stocked'
				},
				{
					id: 'cell',
					name: 'Cell',
					number: 'PRT-2',
					icon: 'battery',
					qty: 4,
					unitCost: 3,
					leadTimeDays: 45,
					supply: 'long-lead'
				}
			]
		}
	];
</script>

<BomTreeGrid {data} product="Light Kit" />
