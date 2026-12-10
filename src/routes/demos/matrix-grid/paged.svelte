<script lang="ts">
	import MatrixGrid from '$lib/registry/blocks/matrix-grid/matrix-grid.svelte';
	import { storeSchema, stores } from '$lib/registry/blocks/matrix-grid/matrix-grid-data.js';

	const data = stores.slice(0, 120);
</script>

<!-- Pages instead of one scrolling list, with roomier rows and the default page sizes changed. -->
<MatrixGrid
	{data}
	schema={storeSchema}
	defaultRowMode="paged"
	defaultDensity="comfortable"
	pageSizes={[10, 25]}
	exportFileName={false}
	height={420}
/>
