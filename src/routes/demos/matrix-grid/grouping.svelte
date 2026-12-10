<script lang="ts">
	import MatrixGrid from '$lib/registry/blocks/matrix-grid/matrix-grid.svelte';
	import { storeSchema, stores } from '$lib/registry/blocks/matrix-grid/matrix-grid-data.js';

	const data = stores.slice(0, 80);
	let grouping = $state(['region', 'format']);
</script>

<div class="flex flex-col gap-2">
	<MatrixGrid {data} schema={storeSchema} bind:grouping height={360} />
	<p class="text-xs text-muted-foreground">Grouping: {grouping.join(' > ') || 'none'}</p>
</div>
