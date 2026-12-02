<script lang="ts">
	// Spike, not published: every record-table prop the demo leaves out.
	import { Button } from '#lib/components/ui/button/index.js';
	import RecordFill from '$lib/registry/blocks/record-table/record-fill.svelte';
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
	let activeCell = $state<{ rowId: string; columnId: string } | null>({
		rowId: 'a3',
		columnId: 'stage'
	});

	// Renewal is read-only here, so a click reports onCellOpen.
	const columns = accountColumns.map((c) => (c.id === 'renewal' ? { ...c, editable: false } : c));
</script>

<main class="flex flex-col gap-3 p-6">
	<RecordTable
		data={{ rows: none ? [] : rows, columns }}
		getRowId={(r) => r.id}
		density="compact"
		openRowId={open}
		bind:activeCell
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
			<Button
				variant="outline"
				size="sm"
				data-jump
				onclick={() => (activeCell = { rowId: rows[400].id, columnId: 'seats' })}
			>
				Jump to row 401
			</Button>
		{/snippet}
		{#snippet headerExtra({ filled })}
			<RecordFill value={filled} />
		{/snippet}
		{#snippet addColumn()}
			<button type="button" class="h-full px-2" data-add-column>+ Add column</button>
		{/snippet}
		{#snippet empty()}
			<p data-empty class="font-medium">Nothing here yet</p>
		{/snippet}
	</RecordTable>
	<p data-log class="text-xs text-muted-foreground">{log}</p>
	<p data-bound class="text-xs text-muted-foreground">
		bound {activeCell?.rowId}
		{activeCell?.columnId}
	</p>
</main>
