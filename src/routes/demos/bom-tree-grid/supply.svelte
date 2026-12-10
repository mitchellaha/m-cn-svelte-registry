<script lang="ts">
	import BomTreeGrid from '$lib/registry/blocks/bom-tree-grid/bom-tree-grid.svelte';
	import type { BomNode, Supply } from '$lib/registry/blocks/bom-tree-grid/types.js';

	const supplies: Supply[] = ['stocked', 'single-source', 'long-lead', 'shortage'];
	const part = (i: number, supply: Supply): BomNode => ({
		id: `p${i}`,
		name: `Part ${i + 1}`,
		number: `PRT-${i + 1}`,
		icon: 'layers',
		qty: 1,
		unitCost: 5 * (i + 1),
		leadTimeDays: 10 * (i + 1),
		supply
	});

	// The assembly shows the worst supply of its parts.
	const data: BomNode[] = [
		{
			id: 'asm',
			name: 'Assembly',
			number: 'ASM-1',
			icon: 'settings',
			qty: 1,
			children: supplies.map((s, i) => part(i, s))
		}
	];
</script>

<BomTreeGrid {data} product="Supply demo" />
