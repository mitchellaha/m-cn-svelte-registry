<script lang="ts">
	import * as DataGrid from '$lib/registry/ui/data-grid/index.js';
	import { columns } from './stores.js';
	import { fetchStores, findStores, saveStores, type StoreRequest } from './store-api.js';

	let query = $state('');
	let filters = $state<DataGrid.ColumnFilter[]>([]);
	let sort = $state<DataGrid.SortState>(null);
	let pageSize = $state(25);
	// Goes up with each save: the totals and counts are the server's, so an edit asks again.
	let saves = $state(0);

	// The page belongs to the search it was picked in, so a new search starts from the first.
	const search = $derived(JSON.stringify({ query: query.trim(), filters, sort }));
	let page = $state.raw({ for: '', index: 0 });
	const pageIndex = $derived(page.for === search ? page.index : 0);

	const asking = (): StoreRequest => ({
		query: query.trim(),
		filters: $state.snapshot(filters),
		sort: $state.snapshot(sort),
		pageIndex,
		pageSize
	});
	const question = $derived(`${saves} ${JSON.stringify(asking())}`);

	// The first page is here before any fetch, so the page renders with its rows.
	const start = findStores(asking());
	let found = $state.raw(start);
	let rows = $state.raw(start.rows);
	// The question the rows on screen answer.
	let answered = $state(`0 ${JSON.stringify(asking())}`);
	const loading = $derived(question !== answered);

	$effect(() => {
		if (!loading) return;
		const request = asking();
		const asked = question;
		let stale = false;
		// Wait for a pause in the typing. An answer to an older question is dropped.
		const timer = setTimeout(async () => {
			const answer = await fetchStores(request);
			if (stale) return;
			found = answer;
			rows = answer.rows;
			answered = asked;
		}, 200);
		return () => {
			stale = true;
			clearTimeout(timer);
		};
	});
</script>

<DataGrid.Root
	bind:rows
	bind:query
	bind:filters
	bind:sort
	{columns}
	manual
	{loading}
	rowCount={found.rowCount}
	totals={found.totals}
	facets={found.facets}
	onChange={(change) => {
		saveStores(change.changed);
		saves += 1;
	}}
	class="h-110"
>
	<DataGrid.Toolbar>
		<DataGrid.Search class="max-w-64" placeholder="Search stores..." bind:value={query} />
		<DataGrid.Status />
	</DataGrid.Toolbar>
	<DataGrid.Filters />
	<DataGrid.Table aria-label="Stores, a page at a time" />
	<DataGrid.Pagination
		{pageIndex}
		{pageSize}
		rowCount={found.rowCount}
		onPageChange={(index) => (page = { for: search, index })}
		onPageSizeChange={(next) => {
			pageSize = next;
			page = { for: search, index: 0 };
		}}
	/>
</DataGrid.Root>
