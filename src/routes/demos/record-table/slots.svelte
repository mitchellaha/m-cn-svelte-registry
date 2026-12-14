<script lang="ts">
	import PlusIcon from '@lucide/svelte/icons/plus';
	import { Button } from '#lib/components/ui/button/index.js';
	import RecordFill from '$lib/registry/blocks/record-table/record-fill.svelte';
	import RecordTable from '$lib/registry/blocks/record-table/record-table.svelte';
	import {
		accountColumns,
		accountRows,
		type Account
	} from '$lib/registry/blocks/record-table/record-table-data.js';

	let rows = $state<Account[]>(structuredClone(accountRows.slice(0, 5)));
	let made = 0;

	function addRow() {
		rows = [
			...rows,
			{
				id: `new-${++made}`,
				company: '',
				domain: '',
				stage: 'new',
				owner: null,
				revenue: null,
				seats: null,
				renewal: null,
				fit: false
			}
		];
	}
</script>

<RecordTable
	data={{ rows, columns: accountColumns }}
	getRowId={(r) => r.id}
	onCellCommit={(rowId, columnId, value) =>
		(rows = rows.map((r) => (r.id === rowId ? { ...r, [columnId]: value } : r)))}
	exportName={null}
	aria-label="Accounts"
>
	{#snippet toolbar()}
		<Button variant="outline" size="sm" onclick={() => (rows = [])}>Clear rows</Button>
	{/snippet}
	{#snippet headerExtra({ filled })}
		<RecordFill value={filled} />
	{/snippet}
	{#snippet footer()}
		<button
			type="button"
			class="flex h-full w-full items-center gap-1 px-2 text-muted-foreground outline-none hover:bg-muted/50 hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset"
			onclick={addRow}
		>
			<PlusIcon class="size-3.5" />Add row
		</button>
	{/snippet}
	{#snippet empty()}
		<div class="flex flex-col items-center gap-2 py-6">
			<p class="font-medium">No accounts yet</p>
			<Button size="sm" onclick={addRow}><PlusIcon />Add account</Button>
		</div>
	{/snippet}
</RecordTable>
