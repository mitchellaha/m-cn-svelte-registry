<script lang="ts">
	import RecordTable from '$lib/registry/blocks/record-table/record-table.svelte';
	import {
		accountColumns,
		accountRows
	} from '$lib/registry/blocks/record-table/record-table-data.js';
	import type { ColumnFilter } from '$lib/registry/blocks/record-table/types.js';

	const rows = accountRows.slice(0, 40);

	// Filters are plain data: start with some, read them back, save them in a view.
	let filters = $state<ColumnFilter[]>([
		{ id: 'stage', columnId: 'stage', operator: 'anyOf', value: '["won","talks"]' },
		{ id: 'revenue', columnId: 'revenue', operator: 'gte', value: '50000' }
	]);
</script>

<div class="flex flex-col gap-2">
	<RecordTable
		data={{ rows, columns: accountColumns }}
		getRowId={(r) => r.id}
		bind:filters
		exportName={null}
		aria-label="Accounts"
	/>
	<p class="text-xs text-muted-foreground">
		{filters.length}
		{filters.length === 1 ? 'filter' : 'filters'}: {filters
			.map((f) => `${f.columnId} ${f.operator} ${f.value}`)
			.join(', ') || 'none'}
	</p>
</div>
