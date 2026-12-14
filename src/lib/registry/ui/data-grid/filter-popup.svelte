<!-- The form for one column's filter, under its header or its chip. Root has one. -->
<script lang="ts">
	import * as Popover from '#lib/components/ui/popover/index.js';
	import FilterEditor from './filter-editor.svelte';
	import { filterRows } from './logic.js';
	import { useDataGrid } from './state.svelte.js';

	const grid = useDataGrid();
	let content = $state<HTMLElement | null>(null);
	// Kept while the popup fades out, after `filtering` is gone.
	let opener: HTMLElement | null = null;

	const now = $derived(grid.filtering);
	const column = $derived(grid.columns.find((c) => c.id === now?.columnId));
	// What the list in the form counts: the rows every other filter lets through.
	const rows = $derived(
		now
			? filterRows(
					grid.searched,
					grid.columns,
					grid.filters.filter((f) => f.columnId !== now.columnId && f.id !== now.filterId)
				)
			: []
	);
</script>

<Popover.Root
	open={now !== null}
	onOpenChange={(open) => {
		if (!open) grid.filtering = null;
	}}
>
	<Popover.Content
		bind:ref={content}
		customAnchor={now?.anchor as HTMLElement | null}
		align="start"
		class="w-72"
		onOpenAutoFocus={(event) => {
			event.preventDefault();
			opener = now?.opener ?? null;
			content?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
		}}
		onCloseAutoFocus={(event) => {
			event.preventDefault();
			// Bits remounts the focus scope while the popup opens, which fires this too.
			if (!grid.filtering) opener?.focus();
		}}
	>
		{#if now && column}
			{#key now.opened}
				<FilterEditor
					{column}
					initial={now.initial}
					all={grid.rows}
					{rows}
					onApply={(operator, value) => grid.applyFilter(operator, value)}
					onClear={() => {
						grid.filters = grid.filters.filter((f) => f.id !== now.filterId);
						grid.filtering = null;
					}}
				/>
			{/key}
		{/if}
	</Popover.Content>
</Popover.Root>
