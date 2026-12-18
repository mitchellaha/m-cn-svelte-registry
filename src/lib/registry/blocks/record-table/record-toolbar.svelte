<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import DownloadIcon from '@lucide/svelte/icons/download';
	import { Button, buttonVariants } from '#lib/components/ui/button/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import { cn } from '#lib/utils.js';
	import * as DataGrid from '$lib/registry/ui/data-grid/index.js';
	import { rowCountLabel } from '$lib/registry/ui/data-grid/index.js';
	import type { RecordColumn, RecordRemote, RecordView } from './types.js';

	/**
	 * The bar above the grid: views, the column count (a menu that shows and hides columns), the
	 * row count, search and export. Sort and filter live in the column menus.
	 */
	let {
		columns,
		hidden = $bindable([]),
		shownColumns,
		rows,
		totalRows,
		selected,
		remote,
		query = $bindable(''),
		views,
		view,
		onViewPick,
		onViewSave,
		onExport,
		children,
		end
	}: {
		/** Every column in display order. The first is the title and always shows. */
		columns: RecordColumn<T>[];
		/** Ids of the columns that do not show. Bindable. */
		hidden?: string[];
		shownColumns: number;
		rows: number;
		totalRows: number;
		selected: number;
		/** Server mode: the count reads these totals instead of `rows` and `totalRows`. */
		remote?: Pick<RecordRemote, 'total' | 'all'>;
		query?: string;
		views?: RecordView[];
		view?: string;
		onViewPick: (view: RecordView) => void;
		onViewSave?: () => void;
		onExport?: () => void;
		children?: Snippet;
		end?: Snippet;
	} = $props();

	const current = $derived(views?.find((v) => v.id === view));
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

	<DropdownMenu.Root>
		<DropdownMenu.Trigger
			class={cn(
				buttonVariants({ variant: 'ghost', size: 'sm' }),
				'text-muted-foreground tabular-nums'
			)}
		>
			{shownColumns}/{columns.length} columns
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="start" class="max-h-80 min-w-48">
			<DropdownMenu.Group>
				<DropdownMenu.Label>Visible columns</DropdownMenu.Label>
				{#each columns as column, i (column.id)}
					<DropdownMenu.CheckboxItem
						checked={i === 0 || !hidden.includes(column.id)}
						disabled={i === 0}
						closeOnSelect={false}
						onCheckedChange={(on) =>
							(hidden = on ? hidden.filter((id) => id !== column.id) : [...hidden, column.id])}
					>
						{#if column.icon}<column.icon />{/if}
						{column.header}
					</DropdownMenu.CheckboxItem>
				{/each}
			</DropdownMenu.Group>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
	<span class="text-muted-foreground tabular-nums" aria-live="polite">
		{rowCountLabel(rows, totalRows, remote)}{#if selected}
			· {selected} selected{/if}
	</span>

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
