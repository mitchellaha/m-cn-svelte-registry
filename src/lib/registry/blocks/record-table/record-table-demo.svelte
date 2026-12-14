<script lang="ts">
	import CopyIcon from '@lucide/svelte/icons/copy';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import TrashIcon from '@lucide/svelte/icons/trash-2';
	import * as ContextMenu from '#lib/components/ui/context-menu/index.js';
	import RecordFill from './record-fill.svelte';
	import RecordTable from './record-table.svelte';
	import { accountColumns, accountRows, type Account } from './record-table-data.js';
	import type { CellStatus, RecordView } from './types.js';

	let rows = $state<Account[]>(structuredClone(accountRows));
	let selection = $state<string[]>([]);
	let status = $state<CellStatus>({});
	let last = $state('');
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
			id: 'won',
			name: 'Won, by revenue',
			sort: { columnId: 'revenue', direction: 'desc' },
			filters: [{ id: 'won', columnId: 'stage', operator: 'is', value: 'won' }]
		}
	]);
	// Ids for new rows only count up, so a delete never frees one for reuse.
	let made = 0;
	const timers: Record<string, ReturnType<typeof setTimeout>[]> = {};

	// The table reports an edit; the rows are ours to change. The timers stand in for a request.
	function commit(rowId: string, columnId: string, value: string | number | boolean | null) {
		rows = rows.map((r) => (r.id === rowId ? { ...r, [columnId]: value } : r));
		const key = `${rowId}:${columnId}`;
		timers[key]?.forEach(clearTimeout);
		status[key] = 'saving';
		timers[key] = [
			setTimeout(() => (status[key] = 'saved'), 600),
			setTimeout(() => delete status[key], 1800)
		];
	}

	function duplicate(rowIds: string[]) {
		const copies = rows
			.filter((r) => rowIds.includes(r.id))
			.map((r) => ({
				...r,
				id: `${r.id}-copy-${++made}`,
				company: `${r.company} (copy)`
			}));
		rows = [...rows, ...copies];
	}

	function remove(rowIds: string[]) {
		rows = rows.filter((r) => !rowIds.includes(r.id));
		selection = selection.filter((id) => !rowIds.includes(id));
	}

	function addRow() {
		const blank: Account = {
			id: `new-${++made}`,
			company: '',
			domain: '',
			stage: 'new',
			owner: null,
			revenue: null,
			seats: null,
			renewal: null,
			fit: false
		};
		rows = [...rows, blank];
	}
</script>

<div class="flex flex-col gap-2">
	<RecordTable
		data={{ rows, columns: accountColumns }}
		getRowId={(r) => r.id}
		bind:selection
		{views}
		bind:view
		onViewSave={(state) => {
			const id = `view-${++made}`;
			views = [...views, { ...state, id, name: `My view ${views.length - 2}` }];
			view = id;
		}}
		exportName="accounts"
		cellStatus={status}
		onCellCommit={commit}
		onRowOpen={(id) => (last = `Opened ${rows.find((r) => r.id === id)?.company || 'a new row'}`)}
		aria-label="Accounts"
	>
		{#snippet rowMenu({ rowIds })}
			<ContextMenu.Item onSelect={() => duplicate(rowIds)}>
				<CopyIcon />Duplicate
			</ContextMenu.Item>
			<ContextMenu.Item variant="destructive" onSelect={() => remove(rowIds)}>
				<TrashIcon />Delete {rowIds.length > 1 ? `${rowIds.length} rows` : 'row'}
			</ContextMenu.Item>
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
	</RecordTable>
	<p class="text-xs text-muted-foreground" aria-live="polite">
		{last ||
			'Click a cell to edit. Arrows move, Shift or drag selects a block, drag the checkboxes to tick rows, right-click for actions.'}
	</p>
</div>
