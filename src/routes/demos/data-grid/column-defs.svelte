<script lang="ts">
	import * as DataGrid from '$lib/registry/ui/data-grid/index.js';

	type Deal = { id: string; company: string; stage: string; amount: number; won: number };

	let deals = $state.raw<Deal[]>([
		{ id: '1', company: 'Alder Freight', stage: 'won', amount: 48_000, won: 48_000 },
		{ id: '2', company: 'Birch Labs', stage: 'open', amount: 21_500, won: 0 },
		{ id: '3', company: 'Cedar Mills', stage: 'open', amount: 64_000, won: 0 },
		{ id: '4', company: 'Fern Supply', stage: 'lost', amount: 12_000, won: 0 },
		{ id: '5', company: 'Granite Works', stage: 'won', amount: 30_500, won: 30_500 }
	]);

	// TanStack Table's names. What the grid adds to a column goes in `meta`.
	const columns: DataGrid.GridColumnDef<Deal>[] = [
		{ accessorKey: 'company', header: 'Company', meta: { editable: true, width: 200 } },
		{
			accessorKey: 'stage',
			header: 'Stage',
			meta: {
				type: 'tag',
				editable: true,
				options: [
					{ value: 'open', label: 'Open', tone: 'sky' },
					{ value: 'won', label: 'Won', tone: 'emerald' },
					{ value: 'lost', label: 'Lost', tone: 'red' }
				]
			}
		},
		{
			accessorKey: 'amount',
			header: 'Amount',
			meta: { type: 'currency', editable: true, total: 'sum' }
		},
		{
			id: 'rate',
			header: 'Win rate',
			accessorFn: (deal) => (deal.amount ? deal.won / deal.amount : null),
			meta: { type: 'percent', total: { of: (d) => d.won, per: (d) => d.amount } }
		}
	];
</script>

<DataGrid.Root bind:rows={deals} {columns} class="h-72">
	<DataGrid.Table aria-label="Deals" />
</DataGrid.Root>
