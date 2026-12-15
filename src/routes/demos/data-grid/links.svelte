<script lang="ts">
	import { resolve } from '$app/paths';
	import * as DataGrid from '$lib/registry/ui/data-grid/index.js';
	import { columns, makeStores, type Store } from './stores.js';

	let stores = $state.raw(makeStores(8));
	const shown = ['name', 'region', 'manager', 'status', 'sales', 'margin'];
</script>

<DataGrid.Root bind:rows={stores} columns={columns.filter((c) => shown.includes(c.id))}>
	<DataGrid.Table
		aria-label="Stores"
		rowHref={(store: Store) => `${resolve('/preview/store')}/?id=${store.id}`}
	/>
</DataGrid.Root>
