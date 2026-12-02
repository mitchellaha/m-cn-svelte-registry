<script lang="ts" generics="T">
	import XIcon from '@lucide/svelte/icons/x';
	import { OPERATOR_LABELS, VALUELESS, filterValueLabel } from './logic.js';
	import type { ColumnFilter, RecordColumn } from './types.js';

	/** The active filters as chips above the grid. A click edits one, × removes it. */
	let {
		filters,
		columns,
		onEdit,
		onRemove,
		onClear
	}: {
		filters: ColumnFilter[];
		columns: RecordColumn<T>[];
		onEdit: (filter: ColumnFilter, anchor: HTMLElement) => void;
		onRemove: (id: string) => void;
		onClear: () => void;
	} = $props();

	const focus =
		'outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset rounded-sm';
</script>

{#if filters.length}
	<fieldset
		class="flex min-w-0 shrink-0 flex-wrap items-center gap-1.5 border-b px-2 py-1.5 text-xs"
	>
		<legend class="sr-only">Active filters</legend>
		{#each filters as filter (filter.id)}
			{@const column = columns.find((c) => c.id === filter.columnId)}
			{#if column}
				<span
					class="inline-flex h-6 items-center rounded-[5px] border bg-muted transition-[opacity,scale] duration-200 starting:scale-95 starting:opacity-0"
				>
					<button
						type="button"
						class="inline-flex h-[22px] items-center gap-[5px] pr-1 pl-2 whitespace-nowrap text-muted-foreground hover:text-foreground {focus}"
						onclick={(event) => onEdit(filter, event.currentTarget)}
					>
						{#if column.icon}<column.icon class="size-3.5" />{/if}
						<span class="font-medium text-foreground">{column.header}</span>
						<span>{OPERATOR_LABELS[filter.operator]}</span>
						{#if !VALUELESS.has(filter.operator)}
							<span class="text-foreground">{filterValueLabel(column, filter.value) || '…'}</span>
						{/if}
					</button>
					<button
						type="button"
						class="grid size-[22px] place-content-center text-muted-foreground hover:text-foreground {focus}"
						aria-label="Remove filter {column.header}"
						onclick={() => onRemove(filter.id)}
					>
						<XIcon class="size-3" />
					</button>
				</span>
			{/if}
		{/each}
		<button
			type="button"
			class="ml-auto h-6 rounded-[5px] px-2 text-muted-foreground hover:bg-muted hover:text-foreground {focus}"
			onclick={onClear}
		>
			Reset
		</button>
	</fieldset>
{/if}
