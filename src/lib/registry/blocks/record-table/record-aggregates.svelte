<script lang="ts" generics="T">
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import { cn } from '#lib/utils.js';
	import {
		AGGREGATE_LABELS,
		AGGREGATE_SHORT,
		footerCell,
		isNumeric
	} from '$lib/registry/ui/data-grid/index.js';
	import type { Aggregate, RecordColumn, RecordRemote } from './types.js';

	/** The Calculate row: one figure per column (count, empty, sums ...), over the rows that show. */
	let {
		columns,
		rows,
		chosen = $bindable({}),
		width,
		widthOf,
		selectWidth,
		trailingWidth = 0,
		cellClass,
		remote
	}: {
		columns: RecordColumn<T>[];
		rows: T[];
		/** The figure picked per column id. */
		chosen?: Record<string, Aggregate>;
		/** Pixels: the width of the grid above. */
		width: number;
		/** Pixels: each column's width as the grid draws it (resized or grown). */
		widthOf: (column: RecordColumn<T>) => number;
		selectWidth: number;
		trailingWidth?: number;
		cellClass: string;
		/** Server mode: only the title column counts, and it reads the whole list's total. */
		remote?: Pick<RecordRemote, 'total'>;
	} = $props();
</script>

<div
	role="row"
	class="group/foot sticky bottom-0 z-30 flex h-8 min-w-full text-muted-foreground"
	style:width="{width}px"
>
	{#if selectWidth > 0}
		<div
			role="presentation"
			class={cn(cellClass, 'sticky left-0 z-10 border-t')}
			style:width="{selectWidth}px"
		></div>
	{/if}
	{#each columns as column, c (column.id)}
		{@const { kind, figure, options } = footerCell(
			column,
			rows,
			chosen[column.id],
			c === 0,
			remote
		)}
		<div
			role="gridcell"
			class={cn(cellClass, 'flex border-t', c === 0 && 'sticky z-10')}
			style:width="{widthOf(column)}px"
			style:left={c === 0 ? `${selectWidth}px` : undefined}
		>
			<!-- A column with no figures to offer has no menu. -->
			{#if options.length}
				<DropdownMenu.Root>
					<DropdownMenu.Trigger
						class={cn(
							'flex w-full items-center gap-1 px-2 whitespace-nowrap transition-opacity outline-none hover:bg-muted/50 hover:text-foreground focus-visible:opacity-100 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset aria-expanded:bg-muted aria-expanded:text-foreground aria-expanded:opacity-100',
							isNumeric(column) && 'justify-end',
							!figure &&
								c > 0 &&
								'opacity-0 group-hover/foot:opacity-100 pointer-coarse:opacity-100'
						)}
						aria-label="Calculate for {column.header}"
					>
						{#if figure}
							<span>{AGGREGATE_SHORT[kind]}</span>
							<span class="truncate text-foreground tabular-nums">{figure}</span>
						{:else}
							Calculate<ChevronDownIcon class="size-3" />
						{/if}
					</DropdownMenu.Trigger>
					<DropdownMenu.Content side="top" align="start" class="min-w-48">
						<DropdownMenu.RadioGroup
							value={kind}
							onValueChange={(value) => (chosen[column.id] = value as Aggregate)}
						>
							<DropdownMenu.Label>Calculate · {column.header}</DropdownMenu.Label>
							{#each options as option (option)}
								<DropdownMenu.RadioItem value={option} closeOnSelect>
									{AGGREGATE_LABELS[option]}
								</DropdownMenu.RadioItem>
							{/each}
						</DropdownMenu.RadioGroup>
					</DropdownMenu.Content>
				</DropdownMenu.Root>
			{/if}
		</div>
	{/each}
	{#if trailingWidth}
		<div
			role="presentation"
			class={cn(cellClass, 'border-t')}
			style:width="{trailingWidth}px"
		></div>
	{/if}
	<div role="presentation" class={cn(cellClass, 'min-w-0 flex-1 border-t border-r-0')}></div>
</div>
