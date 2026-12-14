<!-- Saves the rows that match as a CSV file, in the order on screen. -->
<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import { mergeProps } from 'bits-ui';
	import DownloadIcon from '@lucide/svelte/icons/download';
	import { Button } from '#lib/components/ui/button/index.js';
	import { useDataGrid } from './state.svelte.js';

	let {
		ref = $bindable(null),
		filename,
		variant = 'ghost',
		size = 'icon-sm',
		children,
		...restProps
	}: ComponentProps<typeof Button> & {
		/** Defaults to the rows' name, as in "stores.csv". */
		filename?: string;
	} = $props();

	const grid = useDataGrid();

	function save() {
		// The mark at the start makes a spreadsheet read the file as UTF-8.
		const file = new Blob(['﻿', grid.csv()], { type: 'text/csv;charset=utf-8' });
		const link = document.createElement('a');
		link.href = URL.createObjectURL(file);
		link.download = filename ?? `${grid.noun.many}.csv`;
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 1000);
		grid.note = `Exported ${grid.count(grid.filtered.length)}`;
	}
</script>

<Button
	bind:ref
	data-grid="export-button"
	{variant}
	{size}
	aria-label="Export {grid.count(grid.filtered.length)}"
	title="Export CSV"
	{...mergeProps(restProps as Record<string, unknown>, { onclick: save })}
>
	{#if children}{@render children()}{:else}<DownloadIcon />{/if}
</Button>
