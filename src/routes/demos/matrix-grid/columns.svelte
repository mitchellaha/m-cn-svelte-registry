<script lang="ts">
	import MatrixGrid from '$lib/registry/blocks/matrix-grid/matrix-grid.svelte';
	import { storeSchema, stores } from '$lib/registry/blocks/matrix-grid/matrix-grid-data.js';

	const data = stores.slice(0, 60);
	// Figure ids, from the schema. Header bands follow the figures that stay.
	let columns = $state(['y-sales', 'y-margin-pct', 'plan', 'attainment']);
</script>

<div class="flex flex-col gap-2">
	<MatrixGrid {data} schema={storeSchema} grouping={['region']} bind:columns height={360} />
	<p class="text-xs text-muted-foreground">Shown: {columns.join(', ')}</p>
</div>
