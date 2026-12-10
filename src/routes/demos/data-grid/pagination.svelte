<script lang="ts">
	import * as DataGrid from '$lib/registry/ui/data-grid/index.js';

	let pageIndex = $state(0);
	let pageSize = $state(25);
</script>

<DataGrid.Pagination
	{pageIndex}
	{pageSize}
	rowCount={240}
	onPageChange={(next) => (pageIndex = next)}
	onPageSizeChange={(next) => {
		pageSize = next;
		pageIndex = 0;
	}}
/>
