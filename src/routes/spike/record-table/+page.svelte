<script lang="ts">
	// Spike, not published: every record-table prop the demo leaves out.
	import { Button } from '#lib/components/ui/button/index.js';
	import RecordTable from '$lib/registry/blocks/record-table/record-table.svelte';
	import {
		accountColumns,
		accountRows,
		type Account
	} from '$lib/registry/blocks/record-table/record-table-data.js';

	let rows = $state<Account[]>(structuredClone(accountRows));
	let open = $state<string | null>(null);
	let log = $state('');
	let none = $state(false);

	// Renewal is read-only here, so a click reports onCellOpen.
	const columns = accountColumns.map((c) => (c.id === 'renewal' ? { ...c, editable: false } : c));
</script>

<main class="flex flex-col gap-3 p-6">
	<RecordTable
		data={{ rows: none ? [] : rows, columns }}
		getRowId={(r) => r.id}
		density="compact"
		openRowId={open}
		onRowOpen={(id) => (open = id)}
		onCellOpen={(rowId, columnId) => (log = `cell open ${rowId} ${columnId}`)}
		onActiveCellChange={(cell) => (log = `active ${cell?.rowId} ${cell?.columnId}`)}
		onColumnFilter={(id) => {
			if (id !== 'seats') return false;
			log = 'own filter for seats';
			return true;
		}}
		onCellCommit={(rowId, columnId, value) =>
			(rows = rows.map((r) => (r.id === rowId ? { ...r, [columnId]: value } : r)))}
	>
		{#snippet toolbar()}
			<Button variant="outline" size="sm" onclick={() => (none = !none)}>Toggle rows</Button>
		{/snippet}
		{#snippet headerExtra(columnId)}
			<span data-extra={columnId}>{columnId === 'company' ? '100%' : '50%'}</span>
		{/snippet}
		{#snippet addColumn()}
			<button type="button" class="h-full px-2" data-add-column>+ Add column</button>
		{/snippet}
		{#snippet empty()}
			<p data-empty class="font-medium">Nothing here yet</p>
		{/snippet}
	</RecordTable>
	<p data-log class="text-xs text-muted-foreground">{log}</p>
</main>
