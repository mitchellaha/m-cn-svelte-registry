<script lang="ts">
	import RecordTable from '$lib/registry/blocks/record-table/record-table.svelte';
	import {
		accountColumns,
		accountRows
	} from '$lib/registry/blocks/record-table/record-table-data.js';
	import type { RecordView } from '$lib/registry/blocks/record-table/types.js';

	const rows = accountRows.slice(0, 40);

	let view = $state('all');
	let views = $state<RecordView[]>([
		{ id: 'all', name: 'All accounts' },
		{
			id: 'renewals',
			name: 'Renewing soon',
			sort: { columnId: 'renewal', direction: 'asc' },
			filters: [{ id: 'soon', columnId: 'renewal', operator: 'within', value: 'next-30' }],
			hidden: ['fit']
		},
		{
			id: 'big',
			name: 'Largest first',
			sort: { columnId: 'revenue', direction: 'desc' },
			density: 'compact'
		}
	]);
	let saved = 0;
</script>

<RecordTable
	data={{ rows, columns: accountColumns }}
	getRowId={(r) => r.id}
	{views}
	bind:view
	onViewSave={(state) => {
		const id = `saved-${++saved}`;
		views = [...views, { ...state, id, name: `Saved view ${saved}` }];
		view = id;
	}}
	exportName="accounts"
	aria-label="Accounts"
/>
