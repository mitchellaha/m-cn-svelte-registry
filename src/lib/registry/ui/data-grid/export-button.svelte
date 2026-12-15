<!-- Saves the rows that match as a CSV file, in the order on screen. -->
<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import { mergeProps } from 'bits-ui';
	import DownloadIcon from '@lucide/svelte/icons/download';
	import { Button } from '#lib/components/ui/button/index.js';
	import { downloadCsv } from './logic.js';
	import { useGrid } from './state.svelte.js';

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

	const grid = useGrid();

	function save() {
		downloadCsv(filename ?? `${grid.noun.many}.csv`, grid.csv());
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
