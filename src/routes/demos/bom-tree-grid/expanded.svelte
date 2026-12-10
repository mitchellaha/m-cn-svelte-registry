<script lang="ts">
	import BomTreeGrid from '$lib/registry/blocks/bom-tree-grid/bom-tree-grid.svelte';
	import { demoBom } from '$lib/registry/blocks/bom-tree-grid/demo-data.js';
</script>

<!-- true opens every assembly. A map of node ids opens only those. -->
<BomTreeGrid data={demoBom.slice(0, 1)} defaultExpanded={true} />
