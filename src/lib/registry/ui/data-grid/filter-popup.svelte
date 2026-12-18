<!-- The form for one column's filter, under its header or its chip. -->
<script lang="ts" generics="T">
	import * as Popover from '#lib/components/ui/popover/index.js';
	import FilterEditor from './filter-editor.svelte';
	import { applyFilter, filterRows, type Facet, type OpenFilter } from './logic.js';
	import type { ColumnFilter, FacetOption, GridColumn } from './types.js';

	let {
		open = $bindable(),
		filters = $bindable(),
		columns,
		rows,
		searched,
		facets,
		loadFacets
	}: {
		/** The filter in the form. Null closes it. Bindable. */
		open: OpenFilter | null;
		/** Bindable. */
		filters: ColumnFilter[];
		columns: GridColumn<T>[];
		rows: T[];
		/** The rows the search lets through. The list in the form counts these. */
		searched: T[];
		/** What a column's list holds, in place of the values and counts of the rows. */
		facets?: (column: GridColumn<T>, all: T[], rows: T[]) => Facet[];
		/** A column's list from a server, asked when its form opens on a list. Takes the place of `facets`. */
		loadFacets?: (columnId: string) => Promise<FacetOption[]>;
	} = $props();

	let content = $state<HTMLElement | null>(null);
	// Kept while the popup fades out, after `open` is gone.
	let opener: HTMLElement | null = null;

	const column = $derived(columns.find((c) => c.id === open?.columnId));
	// The rows every other filter lets through.
	const counted = $derived(
		open && !loadFacets
			? filterRows(
					searched,
					columns,
					filters.filter((f) => f.columnId !== open?.columnId && f.id !== open?.filterId)
				)
			: []
	);
</script>

<Popover.Root
	open={open !== null}
	onOpenChange={(next) => {
		if (!next) open = null;
	}}
>
	<!-- Under a column, it lines up with the whole header cell. -->
	<Popover.Content
		bind:ref={content}
		customAnchor={open?.opener?.closest<HTMLElement>('[data-th]') ?? open?.opener}
		align="start"
		class="w-72"
		onOpenAutoFocus={(event) => {
			event.preventDefault();
			opener = open?.opener ?? null;
			content?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
		}}
		onCloseAutoFocus={(event) => {
			event.preventDefault();
			// Bits remounts the focus scope while the popup opens, which fires this too. Only a real
			// close hands the focus back.
			if (!open) opener?.focus();
		}}
	>
		{#if open && column}
			<!-- A new form each time it opens. -->
			{#key open}
				<FilterEditor
					{column}
					initial={open.initial}
					all={rows}
					rows={counted}
					{facets}
					loadFacets={loadFacets && (() => loadFacets(column.id))}
					onApply={(operator, value) => {
						if (open) filters = applyFilter(filters, open, operator, value);
						open = null;
					}}
					onClear={() => {
						filters = filters.filter((f) => f.id !== open?.filterId);
						open = null;
					}}
				/>
			{/key}
		{/if}
	</Popover.Content>
</Popover.Root>
