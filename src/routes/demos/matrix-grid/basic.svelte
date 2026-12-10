<script lang="ts">
	import MatrixGrid from '$lib/registry/blocks/matrix-grid/matrix-grid.svelte';
	import { storeSchema, stores } from '$lib/registry/blocks/matrix-grid/matrix-grid-data.js';

	const data = stores.slice(0, 60);
</script>

<MatrixGrid {data} schema={storeSchema} grouping={['region']} height={360} />
