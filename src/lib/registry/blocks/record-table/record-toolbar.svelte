<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import Columns3Icon from '@lucide/svelte/icons/columns-3';
	import DownloadIcon from '@lucide/svelte/icons/download';
	import LockIcon from '@lucide/svelte/icons/lock';
	import { Button, buttonVariants } from '#lib/components/ui/button/index.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import * as Popover from '#lib/components/ui/popover/index.js';
	import { cn } from '#lib/utils.js';
	import * as DataGrid from '$lib/registry/ui/data-grid/index.js';
	import { rowCountLabel } from '$lib/registry/ui/data-grid/index.js';
	import type { RecordColumn, RecordRemote, RecordView } from './types.js';

	/**
	 * The bar above the grid: views, search, the Columns popover (shows and hides columns, with an
	 * optional pane beside the list) and export. Sort and filter live in the column menus; the row
	 * count lives in the footer, and screen readers hear it from a status here.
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
		columnAction,
		columnsAside,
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
		/** After a column's name in the Columns list, like a remove button. */
		columnAction?: Snippet<[RecordColumn<T>]>;
		/** A second pane beside the Columns list, like a catalog of columns to add. */
		columnsAside?: Snippet;
		children?: Snippet;
		end?: Snippet;
	} = $props();

	const current = $derived(views?.find((v) => v.id === view));

	// The Columns list: the title, the columns with no `group`, then each group under its name.
	const title = $derived(columns[0]);
	const loose = $derived(columns.slice(1).filter((c) => !c.group));
	const groups = $derived.by(() => {
		const rest = columns.slice(1);
		const names = rest
			.map((c) => c.group)
			.filter((g, i, all): g is string => !!g && all.indexOf(g) === i);
		return names.map((name) => [name, rest.filter((c) => c.group === name)] as const);
	});
	const toggle = (id: string) =>
		(hidden = hidden.includes(id) ? hidden.filter((x) => x !== id) : [...hidden, id]);
</script>

{#snippet columnRow(column: RecordColumn<T>)}
	<li class="flex h-7 shrink-0 items-center gap-2 rounded-sm px-1 hover:bg-muted">
		<Checkbox
			checked={!hidden.includes(column.id)}
			onCheckedChange={() => toggle(column.id)}
			aria-label="Show {column.header}"
			class="size-3.5"
		/>
		{#if column.icon}<column.icon class="size-3.5 shrink-0 text-muted-foreground" />{/if}
		<span class="min-w-0 flex-1 truncate">{column.header}</span>
		{@render columnAction?.(column)}
	</li>
{/snippet}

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

	<DataGrid.Search bind:value={query} aria-label="Search rows" class="max-w-56" />

	<Popover.Root>
		<Popover.Trigger
			class={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'h-7 gap-1 px-2 text-xs')}
		>
			<Columns3Icon data-icon="inline-start" />Columns
			<span class="text-muted-foreground tabular-nums">{shownColumns}</span>
		</Popover.Trigger>
		<Popover.Content
			align="start"
			class={cn(
				'flex max-h-[min(28rem,70svh)] flex-col gap-0 p-0 text-xs',
				columnsAside
					? 'h-[min(28rem,70svh)] w-[min(40rem,calc(100vw-2rem))] sm:grid sm:grid-cols-2'
					: 'w-64'
			)}
		>
			<section
				class={cn(
					'flex min-h-0 flex-1 flex-col gap-1.5 p-3',
					columnsAside && 'border-b sm:border-r sm:border-b-0'
				)}
				aria-label="Columns in this table"
			>
				<p class="font-medium text-muted-foreground">In this table</p>
				<ul class="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto">
					{#if title}
						<li class="flex h-7 shrink-0 items-center gap-2 px-1">
							<LockIcon class="size-3.5 text-muted-foreground" aria-label="Always shows" />
							<span class="min-w-0 flex-1 truncate">{title.header}</span>
						</li>
					{/if}
					{#each loose as column (column.id)}{@render columnRow(column)}{/each}
					{#each groups as [name, members] (name)}
						<li
							class="shrink-0 px-1 pt-2 pb-1 font-medium text-muted-foreground"
							aria-hidden="true"
						>
							{name}
						</li>
						{#each members as column (column.id)}{@render columnRow(column)}{/each}
					{/each}
				</ul>
			</section>
			{#if columnsAside}
				<section class="flex min-h-0 flex-1 flex-col p-3">{@render columnsAside()}</section>
			{/if}
		</Popover.Content>
	</Popover.Root>
	{#if selected}
		<span class="text-muted-foreground tabular-nums">{selected} selected</span>
	{/if}
	<!-- The footer shows the count; screen readers hear it change here. -->
	<span class="sr-only" aria-live="polite">{rowCountLabel(rows, totalRows, remote)}</span>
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
