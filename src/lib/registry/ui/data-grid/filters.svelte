<!-- The filters that are on, each with its column, its condition and its value to change. -->
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn, type WithElementRef } from '#lib/utils.js';
	import FilterChips from './filter-chips.svelte';
	import { useDataGrid } from './state.svelte.js';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: WithElementRef<Omit<HTMLAttributes<HTMLDivElement>, 'children'>> = $props();

	const grid = useDataGrid();
</script>

{#if grid.filters.length}
	<!-- The chips' own line and padding are for the top of a Record Table. -->
	<div
		bind:this={ref}
		data-slot="data-grid-filters"
		class={cn('*:border-0 *:p-0', className)}
		{...restProps}
	>
		<FilterChips
			filters={grid.filters}
			columns={grid.columns}
			onEdit={(filter, anchor) => grid.openFilter(filter.columnId, anchor, filter.id)}
			onSwitch={(filter, anchor, columnId, operator) =>
				grid.openFilter(columnId, anchor, filter.id, { operator, value: '' })}
			onChange={(next) => {
				grid.filters = grid.filters.map((f) => (f.id === next.id ? next : f));
			}}
			onRemove={(id) => {
				grid.filters = grid.filters.filter((f) => f.id !== id);
			}}
			onClear={() => {
				grid.filters = [];
			}}
		/>
	</div>
{/if}
