<!-- Adds a row at the top and opens its name. Needs `createRow` on Root. -->
<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import { mergeProps } from 'bits-ui';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import { Button } from '#lib/components/ui/button/index.js';
	import { useDataGrid } from './state.svelte.js';

	let {
		ref = $bindable(null),
		size = 'sm',
		disabled = false,
		children,
		...restProps
	}: ComponentProps<typeof Button> = $props();

	const grid = useDataGrid();
</script>

<!-- A search or a filter could hide the new row at once. -->
<Button
	bind:ref
	data-grid="add-button"
	{size}
	disabled={disabled || grid.narrowed || !grid.canAdd}
	title={grid.narrowed ? 'Clear the search and filters first' : undefined}
	{...mergeProps(restProps as Record<string, unknown>, { onclick: () => grid.table?.add(null) })}
>
	{#if children}{@render children()}{:else}
		<PlusIcon data-icon="inline-start" />
		Add {grid.noun.one}
	{/if}
</Button>
