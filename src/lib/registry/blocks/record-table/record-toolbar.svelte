<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';
	import ArrowDownUpIcon from '@lucide/svelte/icons/arrow-down-up';
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import DownloadIcon from '@lucide/svelte/icons/download';
	import ListFilterIcon from '@lucide/svelte/icons/list-filter';
	import { Button, buttonVariants } from '#lib/components/ui/button/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import { cn } from '#lib/utils.js';
	import * as DataGrid from '$lib/registry/ui/data-grid/index.js';
	import type { RecordColumn, RecordView, SortState } from './types.js';

	/** The bar above the grid: views, counts, filter, sort, search and export. */
	let {
		columns,
		shownColumns,
		rows,
		totalRows,
		selected,
		query = $bindable(''),
		sort = $bindable(null),
		filterCount,
		views,
		view,
		onViewPick,
		onViewSave,
		onFilter,
		onExport,
		children,
		end
	}: {
		/** Every column, for the filter and sort menus. */
		columns: RecordColumn<T>[];
		shownColumns: number;
		rows: number;
		totalRows: number;
		selected: number;
		query?: string;
		sort?: SortState;
		filterCount: number;
		views?: RecordView[];
		view?: string;
		onViewPick: (view: RecordView) => void;
		onViewSave?: () => void;
		/** A column was picked to filter on. `trigger` is the filter button. */
		onFilter: (columnId: string, trigger: HTMLElement | null) => void;
		onExport?: () => void;
		children?: Snippet;
		end?: Snippet;
	} = $props();

	const icon = cn(buttonVariants({ variant: 'ghost', size: 'icon-sm' }), 'relative');
	const DOT = 'absolute top-0.5 right-0.5 size-1.5 rounded-full bg-primary';
	const current = $derived(views?.find((v) => v.id === view));

	let filterButton = $state<HTMLElement | null>(null);
	// The filter popup takes focus, so it waits until this menu has closed and given focus back.
	let filterNext: string | null = null;
</script>

<div class="flex flex-wrap items-center gap-x-2 gap-y-1.5 border-b p-2 text-xs">
	{#if views?.length || onViewSave}
		<DropdownMenu.Root>
			<DropdownMenu.Trigger class={buttonVariants({ variant: 'ghost', size: 'sm' })}>
				{current?.name ?? 'Custom view'}
				<ChevronDownIcon data-icon="inline-end" />
			</DropdownMenu.Trigger>
			<DropdownMenu.Content align="start" class="min-w-48">
				<DropdownMenu.Group>
					<DropdownMenu.Label>Views</DropdownMenu.Label>
					<DropdownMenu.RadioGroup value={view ?? ''}>
						{#each views ?? [] as item (item.id)}
							<DropdownMenu.RadioItem value={item.id} onSelect={() => onViewPick(item)}>
								{item.name}
							</DropdownMenu.RadioItem>
						{/each}
					</DropdownMenu.RadioGroup>
				</DropdownMenu.Group>
				{#if onViewSave}
					<DropdownMenu.Separator />
					<DropdownMenu.Item onSelect={onViewSave}>Save as new view</DropdownMenu.Item>
				{/if}
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	{/if}

	<span class="text-muted-foreground tabular-nums">{shownColumns}/{columns.length} columns</span>
	<span class="text-muted-foreground tabular-nums" aria-live="polite">
		{rows}/{totalRows}
		{totalRows === 1 ? 'row' : 'rows'}{#if selected}
			· {selected} selected{/if}
	</span>

	<DropdownMenu.Root
		onOpenChangeComplete={(open) => {
			if (open || !filterNext) return;
			const columnId = filterNext;
			filterNext = null;
			onFilter(columnId, filterButton);
		}}
	>
		<DropdownMenu.Trigger
			bind:ref={filterButton}
			class={icon}
			aria-label={filterCount ? `Add filter (${filterCount} active)` : 'Add filter'}
		>
			<ListFilterIcon />
			{#if filterCount}<span class={DOT}></span>{/if}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="start" class="max-h-80 min-w-48">
			<DropdownMenu.Group>
				<DropdownMenu.Label>Filter by</DropdownMenu.Label>
				{#each columns as column (column.id)}
					<DropdownMenu.Item onSelect={() => (filterNext = column.id)}>
						{#if column.icon}<column.icon />{/if}
						{column.header}
					</DropdownMenu.Item>
				{/each}
			</DropdownMenu.Group>
		</DropdownMenu.Content>
	</DropdownMenu.Root>

	<DropdownMenu.Root>
		<DropdownMenu.Trigger
			class={icon}
			aria-label={sort
				? `Sort (${columns.find((c) => c.id === sort?.columnId)?.header}, ${sort.direction === 'asc' ? 'ascending' : 'descending'})`
				: 'Sort'}
		>
			<ArrowDownUpIcon />
			{#if sort}<span class={DOT}></span>{/if}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="start" class="max-h-96 min-w-48">
			<DropdownMenu.Group>
				<DropdownMenu.Label>Sort by</DropdownMenu.Label>
				<DropdownMenu.RadioGroup
					value={sort?.columnId ?? ''}
					onValueChange={(columnId) => (sort = { columnId, direction: sort?.direction ?? 'asc' })}
				>
					{#each columns as column (column.id)}
						<DropdownMenu.RadioItem value={column.id}>{column.header}</DropdownMenu.RadioItem>
					{/each}
				</DropdownMenu.RadioGroup>
			</DropdownMenu.Group>
			{#if sort}
				<DropdownMenu.Separator />
				<DropdownMenu.RadioGroup
					value={sort.direction}
					onValueChange={(direction) =>
						(sort = sort && { ...sort, direction: direction === 'desc' ? 'desc' : 'asc' })}
				>
					<DropdownMenu.RadioItem value="asc">Ascending</DropdownMenu.RadioItem>
					<DropdownMenu.RadioItem value="desc">Descending</DropdownMenu.RadioItem>
				</DropdownMenu.RadioGroup>
				<DropdownMenu.Separator />
				<DropdownMenu.Item onSelect={() => (sort = null)}>Clear sort</DropdownMenu.Item>
			{/if}
		</DropdownMenu.Content>
	</DropdownMenu.Root>

	<DataGrid.Search bind:value={query} aria-label="Search rows" class="max-w-56" />
	{@render children?.()}

	<div class="ml-auto flex items-center gap-2">
		{#if onExport}
			<Button variant="ghost" size="sm" onclick={onExport}>
				<DownloadIcon data-icon="inline-start" />Export
			</Button>
		{/if}
		{@render end?.()}
	</div>
</div>
