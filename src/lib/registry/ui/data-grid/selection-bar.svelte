<!-- What to do with the ticked rows. Floats over the table, so ticking a row never moves it. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import TrashIcon from '@lucide/svelte/icons/trash-2';
	import XIcon from '@lucide/svelte/icons/x';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import { cn, type WithElementRef } from '#lib/utils.js';
	import Chip from './chip.svelte';
	import { chipVariant } from './logic.js';
	import { useDataGrid } from './state.svelte.js';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> & {
		/** Your own buttons, after the ones that set a column. */
		children?: Snippet;
	} = $props();

	const grid = useDataGrid();
	const size = $derived(grid.ticked.size);
</script>

{#if size}
	<div
		bind:this={ref}
		role="toolbar"
		aria-label="Selected {grid.noun.many}"
		data-slot="data-grid-selection-bar"
		class={cn(
			'absolute bottom-14 left-1/2 z-40 flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-lg border bg-popover p-1 text-popover-foreground shadow-md transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none starting:translate-y-2 starting:opacity-0',
			className
		)}
		{...restProps}
	>
		<span class="px-2 text-xs whitespace-nowrap tabular-nums">
			{size.toLocaleString('en-US')} selected{#if grid.selectedHidden}<span
					class="text-muted-foreground"
				>
					, {grid.selectedHidden.toLocaleString('en-US')} hidden
				</span>{/if}
		</span>
		{#each grid.settable as column (column.id)}
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Button {...props} variant="outline" size="sm">{column.header}</Button>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content side="top" align="start" class="min-w-44">
					<DropdownMenu.Group>
						<DropdownMenu.Label>Set {column.header.toLowerCase()} to</DropdownMenu.Label>
						{#each column.options ?? [] as option (option.value)}
							<DropdownMenu.Item
								onSelect={() =>
									grid.setAll(
										[...grid.ticked],
										column.id,
										option.value,
										option.label ?? option.value
									)}
							>
								<Chip
									variant={chipVariant(column)}
									label={option.label ?? option.value}
									tone={option.tone}
								/>
							</DropdownMenu.Item>
						{/each}
					</DropdownMenu.Group>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		{/each}
		{@render children?.()}
		{#if grid.canRemove}
			<Button
				variant="ghost"
				size="icon-sm"
				aria-label="Remove selected {grid.noun.many}"
				title="Remove"
				onclick={() => {
					grid.remove([...grid.ticked]);
					grid.table?.refocus();
				}}
			>
				<TrashIcon />
			</Button>
		{/if}
		<Button
			variant="ghost"
			size="icon-sm"
			aria-label="Clear selection"
			title="Clear selection"
			onclick={() => {
				grid.selection = [];
				// The bar goes away, and the focus with it.
				grid.table?.refocus();
			}}
		>
			<XIcon />
		</Button>
	</div>
{/if}
