<script lang="ts">
	import XIcon from '@lucide/svelte/icons/x';
	import RecordTable from '$lib/registry/blocks/record-table/record-table.svelte';
	import { accountColumns } from '$lib/registry/blocks/record-table/record-table-data.js';
	import type {
		ColumnFilter,
		RecordColumn,
		SortState
	} from '$lib/registry/blocks/record-table/types.js';
	import { downloadCsv, toCsv } from '$lib/registry/ui/data-grid/index.js';
	import { exportAccounts, fetchAccounts, fetchFacets, type ServerAccount } from './account-api.js';

	const PAGE = 50;

	let query = $state('');
	let filters = $state<ColumnFilter[]>([]);
	let sort = $state<SortState>(null);
	let forecast = $state(false);

	// The list asked for. A new one starts from the first page.
	const search = $derived({
		query: query.trim(),
		filters: $state.snapshot(filters),
		sort: $state.snapshot(sort),
		forecast
	});
	const key = $derived(JSON.stringify(search));
	// The rows themselves: adding the forecast keeps them, and only its own column waits.
	const listKey = $derived(JSON.stringify({ ...search, forecast: undefined }));

	let rows = $state.raw<ServerAccount[]>([]);
	let total = $state<number | null>(null);
	let all = $state<number | null>(null);
	// The list the rows on screen belong to, and whether they carry the forecast.
	let shown = $state('');
	let shownList = $state('');
	let shownForecast = $state(false);
	let loadingMore = $state(false);

	const loading = $derived(listKey !== shownList);

	// A new list: ask for its first page, after a pause in the typing. The same list with the
	// forecast added or removed: ask for every row loaded so far, so none is lost and the scroll
	// stays. An older answer is dropped.
	$effect(() => {
		const asked = key;
		const askedList = listKey;
		const request = search;
		let stale = false;
		const timer = setTimeout(async () => {
			// Read here, outside the effect, so a page appended does not ask again.
			const same = askedList === shownList;
			const limit = same ? Math.max(PAGE, rows.length) : PAGE;
			const page = await fetchAccounts({ ...request, offset: 0, limit });
			if (stale) return;
			// Rows a scroll appended while this ran are kept after the ones it brought.
			rows = same ? [...page.rows, ...rows.slice(page.rows.length)] : page.rows;
			total = page.total;
			all = page.all;
			shown = asked;
			shownList = askedList;
			shownForecast = request.forecast;
		}, 200);
		return () => {
			stale = true;
			clearTimeout(timer);
		};
	});

	async function loadMore() {
		const asked = shown;
		loadingMore = true;
		try {
			const page = await fetchAccounts({ ...search, offset: rows.length, limit: PAGE });
			if (asked === shown) rows = [...rows, ...page.rows];
		} catch (error) {
			// The table asks again once the reader scrolls. Show your own message or retry here.
			console.error('Loading more accounts failed', error);
		} finally {
			loadingMore = false;
		}
	}

	const forecastColumn: RecordColumn<ServerAccount> = {
		id: 'forecast',
		header: 'Forecast',
		type: 'currency',
		accessor: (r) => r.forecast ?? null,
		sortable: false,
		filterable: false,
		aggregates: [],
		group: 'From the server'
	};
	const columns = $derived<RecordColumn<ServerAccount>[]>(
		forecast ? [...accountColumns, { ...forecastColumn, pending: !shownForecast }] : accountColumns
	);
</script>

<RecordTable
	data={{ rows, columns }}
	getRowId={(r) => r.id}
	selectable={false}
	bind:query
	bind:filters
	bind:sort
	remote={{
		total,
		all,
		loading,
		loadingMore,
		// The list the rows belong to, so a new one scrolls back to the top.
		list: loading ? null : shownList,
		onEnd: loadMore,
		facets: (columnId) => fetchFacets(columnId, search),
		onExport: () => downloadCsv('accounts.csv', toCsv(exportAccounts(search), accountColumns))
	}}
	aria-label="Accounts, loaded as you scroll"
>
	{#snippet columnsAside()}
		<p class="font-medium text-muted-foreground">Add a column</p>
		<button
			type="button"
			class="mt-1.5 flex w-full flex-col items-start rounded-sm px-1.5 py-1 text-left outline-none hover:bg-muted focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-60"
			disabled={forecast}
			onclick={() => (forecast = true)}
		>
			<span>Forecast</span>
			<span class="text-muted-foreground">Worked out by the server, per account</span>
		</button>
	{/snippet}
	{#snippet columnAction(column)}
		{#if column.id === 'forecast'}
			<button
				type="button"
				class="rounded-sm p-0.5 text-muted-foreground outline-none hover:bg-background hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring"
				aria-label="Remove {column.header}"
				onclick={() => (forecast = false)}
			>
				<XIcon class="size-3.5" />
			</button>
		{/if}
	{/snippet}
</RecordTable>
