<script lang="ts">
	import * as DataGrid from '$lib/registry/ui/data-grid/index.js';

	type Item = { id: string; name: string; price: number };

	let items = $state.raw<Item[]>([
		{ id: 'a', name: 'Desk lamp', price: 48 },
		{ id: 'b', name: 'Monitor arm', price: 129 },
		{ id: 'c', name: 'Cable tray', price: 22 }
	]);
	let log = $state('Change a price. One below zero is refused.');

	const columns: DataGrid.GridColumn<Item>[] = [
		{ id: 'name', header: 'Item', type: 'text', accessor: (i) => i.name, editable: true },
		{ id: 'price', header: 'Price', type: 'currency', accessor: (i) => i.price, editable: true }
	];

	function onChange(change: DataGrid.GridChange<Item>) {
		if (change.changed.some((item) => item.price < 0)) {
			log = 'Refused: a price cannot be below zero.';
			return false;
		}
		// Send `change.edits`, `change.added` and `change.removed` to your server here.
		log = JSON.stringify({ reason: change.reason, edits: change.edits });
	}
</script>

<DataGrid.Root bind:rows={items} {columns} {onChange}>
	<DataGrid.Table aria-label="Items" />
	<p class="truncate font-mono text-xs text-muted-foreground">{log}</p>
</DataGrid.Root>
