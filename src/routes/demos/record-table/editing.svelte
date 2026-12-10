<script lang="ts">
	import RecordTable from '$lib/registry/blocks/record-table/record-table.svelte';
	import {
		accountColumns,
		accountRows,
		type Account
	} from '$lib/registry/blocks/record-table/record-table-data.js';
	import type { CellStatus } from '$lib/registry/blocks/record-table/types.js';

	let rows = $state<Account[]>(structuredClone(accountRows.slice(0, 6)));
	let status = $state<CellStatus>({});

	// The table reports the edit; writing it into the rows is up to you.
	function commit(rowId: string, columnId: string, value: string | number | boolean | null) {
		rows = rows.map((r) => (r.id === rowId ? { ...r, [columnId]: value } : r));
		const key = `${rowId}:${columnId}`;
		status[key] = 'saving';
		// Stands in for a request: a dot while saving, then a check mark.
		setTimeout(() => (status[key] = 'saved'), 600);
		setTimeout(() => delete status[key], 1800);
	}
</script>

<RecordTable
	data={{ rows, columns: accountColumns }}
	getRowId={(r) => r.id}
	cellStatus={status}
	onCellCommit={commit}
	exportName={null}
	aria-label="Accounts"
/>
