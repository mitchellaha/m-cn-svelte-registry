<script lang="ts">
	import BomTreeGrid from '$lib/registry/blocks/bom-tree-grid/bom-tree-grid.svelte';
	import { demoBom } from '$lib/registry/blocks/bom-tree-grid/demo-data.js';
</script>

<BomTreeGrid data={demoBom.slice(0, 2)} defaultExpanded={{ 'sys-100': true }} />
