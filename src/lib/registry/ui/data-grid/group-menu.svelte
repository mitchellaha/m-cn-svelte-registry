<!-- What the rows are sectioned by, one or two columns deep, and a × for a flat table. -->
<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import { mergeProps } from 'bits-ui';
	import RowsIcon from '@lucide/svelte/icons/rows-3';
	import XIcon from '@lucide/svelte/icons/x';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as ButtonGroup from '#lib/components/ui/button-group/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import { useDataGrid } from './state.svelte.js';

	let {
		ref = $bindable(null),
		variant = 'outline',
		size = 'sm',
		children,
		...restProps
	}: ComponentProps<typeof Button> = $props();

	const grid = useDataGrid();
	const label = $derived(
		grid.grouping.map((id) => grid.columns.find((c) => c.id === id)?.header ?? id).join(', then ')
	);
</script>

<ButtonGroup.Root>
	<DropdownMenu.Root>
		<DropdownMenu.Trigger>
			{#snippet child({ props })}
				<Button
					bind:ref
					data-grid="group-menu"
					{variant}
					{size}
					{...mergeProps(restProps as Record<string, unknown>, props)}
				>
					{#if children}{@render children()}{:else}
						<RowsIcon data-icon="inline-start" />
						<span>
							<span class="font-normal text-muted-foreground">Sections:</span>
							{label || 'none'}
						</span>
					{/if}
				</Button>
			{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="start" class="w-52">
			<DropdownMenu.Group>
				<DropdownMenu.Label>Section by</DropdownMenu.Label>
				<DropdownMenu.RadioGroup
					value={grid.grouping[0] ?? ''}
					onValueChange={(id) => {
						grid.grouping = id ? [id, ...grid.grouping.slice(1).filter((g) => g !== id)] : [];
					}}
				>
					<DropdownMenu.RadioItem value="">Nothing</DropdownMenu.RadioItem>
					{#each grid.groupable as column (column.id)}
						<DropdownMenu.RadioItem value={column.id}>{column.header}</DropdownMenu.RadioItem>
					{/each}
				</DropdownMenu.RadioGroup>
			</DropdownMenu.Group>
			{#if grid.grouping.length}
				<DropdownMenu.Separator />
				<DropdownMenu.Group>
					<DropdownMenu.Label>Then by</DropdownMenu.Label>
					<DropdownMenu.RadioGroup
						value={grid.grouping[1] ?? ''}
						onValueChange={(id) => {
							grid.grouping = [grid.grouping[0], ...(id ? [id] : [])];
						}}
					>
						<DropdownMenu.RadioItem value="">Nothing</DropdownMenu.RadioItem>
						{#each grid.groupable.filter((c) => c.id !== grid.grouping[0]) as column (column.id)}
							<DropdownMenu.RadioItem value={column.id}>{column.header}</DropdownMenu.RadioItem>
						{/each}
					</DropdownMenu.RadioGroup>
				</DropdownMenu.Group>
				<DropdownMenu.Separator />
				<!-- Off, sorting a column only moves the rows inside their sections. -->
				<DropdownMenu.CheckboxItem bind:checked={grid.sortGroups} closeOnSelect={false}>
					Sort the sections too
				</DropdownMenu.CheckboxItem>
			{/if}
		</DropdownMenu.Content>
	</DropdownMenu.Root>
	{#if grid.grouping.length}
		<Button
			{variant}
			size="icon-sm"
			aria-label="Remove sections"
			title="Remove sections"
			onclick={() => {
				grid.grouping = [];
				// This button goes away, and the focus with it.
				ref?.focus();
			}}
		>
			<XIcon />
		</Button>
	{/if}
</ButtonGroup.Root>
