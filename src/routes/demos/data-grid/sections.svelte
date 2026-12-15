<script lang="ts">
	import * as DataGrid from '$lib/registry/ui/data-grid/index.js';
	import { columns, makeStores } from './stores.js';

	let stores = $state.raw(makeStores(80));
	let grouping = $state(['region', 'district']);
</script>

<DataGrid.Root
	bind:rows={stores}
	bind:grouping
	defaultLevel={2}
	columns={columns.filter((c) => c.id !== 'manager' && c.id !== 'status')}
	class="h-110"
>
	{#snippet children(grid)}
		<DataGrid.Toolbar>
			<DataGrid.GroupMenu />
			{#if grouping.length}<DataGrid.DepthMenu {...grid.depthMenu} class="ms-auto" />{/if}
		</DataGrid.Toolbar>
		<DataGrid.GroupNav class="flex-none" />
		<DataGrid.Table aria-label="Stores by region" />
	{/snippet}
</DataGrid.Root>
