<!-- The filters that are on, each with its column, its condition and its value to change. -->
<script lang="ts">
	import type { HTMLFieldsetAttributes } from 'svelte/elements';
	import type { WithElementRef } from '#lib/utils.js';
	import FilterChips from './filter-chips.svelte';
	import { useGrid } from './state.svelte.js';

	let {
		ref = $bindable(null),
		...restProps
	}: WithElementRef<Omit<HTMLFieldsetAttributes, 'children'>, HTMLFieldSetElement> = $props();

	const grid = useGrid();
</script>

<FilterChips
	bind:ref
	bind:filters={grid.filters}
	columns={grid.columns}
	onOpen={(filter, anchor, columnId, start) => grid.openFilter(columnId, anchor, filter.id, start)}
	{...restProps}
/>
