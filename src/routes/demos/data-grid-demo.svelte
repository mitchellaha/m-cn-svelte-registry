<script lang="ts">
	import CopyIcon from '@lucide/svelte/icons/copy';
	import * as ContextMenu from '#lib/components/ui/context-menu/index.js';
	import * as DataGrid from '$lib/registry/ui/data-grid/index.js';
	import { columns, copyOf, makeStores, newStore, type Store } from './data-grid/stores.js';

	let { count = 240 }: { count?: number } = $props();

	// svelte-ignore state_referenced_locally
	let stores = $state.raw(makeStores(count));
	let views = $state.raw<DataGrid.GridView[]>([
		{ id: 'status', name: 'By status', grouping: ['status'] },
		{
			id: 'attention',
			name: 'Needs attention',
			grouping: ['manager'],
			level: 1,
			sort: { columnId: 'gap', direction: 'asc' },
			sortGroups: true,
			filters: [
				{
					id: 'f-status',
					columnId: 'status',
					operator: 'anyOf',
					value: DataGrid.toList(['risk', 'watch'])
				}
			]
		},
		{
			id: 'regions',
			name: 'Region review',
			grouping: ['region', 'district'],
			level: 2,
			hidden: ['manager']
		},
		{ id: 'all', name: 'All stores', sort: { columnId: 'name', direction: 'asc' } }
	]);
</script>

<DataGrid.Root
	bind:rows={stores}
	{columns}
	grouping={views[0].grouping}
	keepEmpty
	removable
	createRow={newStore}
	noun={{ one: 'store', many: 'stores' }}
	class="h-160"
>
	{#snippet children(grid)}
		<DataGrid.Toolbar>
			<DataGrid.ViewMenu bind:views />
			<DataGrid.GroupMenu />
			<DataGrid.Search
				bind:value={grid.query}
				placeholder="Search stores"
				aria-label="Search stores"
				class="sm:max-w-52"
			/>
			<DataGrid.Status />
			<DataGrid.UndoRedo />
			<DataGrid.ExportButton />
			<DataGrid.DisplayMenu
				bind:density={grid.density}
				detailLabel="Subtotal line"
				bind:detail={grid.subtotals}
				columns={grid.choices}
				bind:visible={grid.visible}
			/>
			<DataGrid.AddButton />
		</DataGrid.Toolbar>
		<DataGrid.Filters />
		<DataGrid.Toolbar class="flex-nowrap">
			<DataGrid.GroupNav />
			{#if grid.grouping.length}<DataGrid.DepthMenu {...grid.depthMenu} />{/if}
		</DataGrid.Toolbar>
		<DataGrid.Table aria-label="Stores">
			{#snippet rowMenu(rows: Store[])}
				<DataGrid.RowMenuItems {rows}>
					<ContextMenu.Item
						onSelect={() =>
							grid.insert(rows.map(copyOf), rows[0].id, `Copied ${grid.count(rows.length)}`)}
					>
						<CopyIcon />Duplicate
					</ContextMenu.Item>
				</DataGrid.RowMenuItems>
			{/snippet}
		</DataGrid.Table>
		<DataGrid.SelectionBar />
	{/snippet}
</DataGrid.Root>
