<!-- A record's own page, for the "Rows that open a page" example of the Data Grid. -->
<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as DataGrid from '$lib/registry/ui/data-grid/index.js';
	import { columns, makeStores } from '../../demos/data-grid/stores.js';

	// The page is prerendered once for every store, so the id is read in the browser.
	let id = $state<string | null>(null);
	afterNavigate(() => {
		id = page.url.searchParams.get('id');
	});
	// A new tab has nothing to go back to.
	const back = () =>
		history.length > 1
			? history.back()
			: goto(resolve('/(docs)/components/[name]', { name: 'data-grid' }));
	const store = $derived(makeStores().find((s) => s.id === id));
</script>

<svelte:head>
	<title>{store?.name ?? 'Store'}</title>
</svelte:head>

<main class="mx-auto flex min-h-svh max-w-xl flex-col items-start gap-6 bg-background p-6">
	<Button variant="ghost" size="sm" class="-ms-2" onclick={back}>
		<ArrowLeftIcon data-icon="inline-start" />
		Back to the stores
	</Button>
	{#if store}
		<h1 class="cn-font-heading text-2xl font-semibold">{store.name}</h1>
		<dl class="grid w-full grid-cols-[8rem_1fr] gap-y-3 text-sm">
			{#each columns.slice(1) as column (column.id)}
				<dt class="text-muted-foreground">{column.header}</dt>
				<dd class="flex tabular-nums">{DataGrid.cellText(column, store)}</dd>
			{/each}
		</dl>
	{:else if id}
		<p class="text-sm text-muted-foreground">No store has the id “{id}”.</p>
	{/if}
</main>
