<script lang="ts" module>
	export type HeaderAction = 'asc' | 'desc' | 'clear-sort' | 'filter' | 'hide' | 'left' | 'right';
</script>

<script lang="ts" generics="T">
	import ArrowDownIcon from '@lucide/svelte/icons/arrow-down';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
	import ArrowUpIcon from '@lucide/svelte/icons/arrow-up';
	import EyeOffIcon from '@lucide/svelte/icons/eye-off';
	import GripVerticalIcon from '@lucide/svelte/icons/grip-vertical';
	import ListFilterIcon from '@lucide/svelte/icons/list-filter';
	import XIcon from '@lucide/svelte/icons/x';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import { cn } from '#lib/utils.js';
	import { isNumeric } from './logic.js';
	import type { RecordColumn, SortState } from './types.js';

	/** What sits in a column header: a grip that moves the column, the menu button, and the column's addon. */
	let {
		column,
		pinned = false,
		first = false,
		last = false,
		sort,
		grabbed = false,
		instructionsId,
		onAction
	}: {
		column: RecordColumn<T>;
		/** The title column: it does not move or hide. */
		pinned?: boolean;
		/** First or last of the columns that move. */
		first?: boolean;
		last?: boolean;
		sort: SortState;
		grabbed?: boolean;
		instructionsId: string;
		/** `trigger` is the menu button, for a popup that opens from it. */
		onAction: (action: HeaderAction, trigger: HTMLElement | null) => void;
	} = $props();

	let trigger = $state<HTMLElement | null>(null);
	// "Filter" opens a popup that takes focus, so it waits until the menu has closed and given focus back.
	let filterNext = false;

	const sorted = $derived(sort?.columnId === column.id ? sort.direction : null);
</script>

<span class="flex h-full min-w-0 flex-1 items-center pr-1">
	{#if !pinned}
		<button
			type="button"
			data-grip
			class={cn(
				'ml-0.5 grid h-5.5 w-4 shrink-0 cursor-grab touch-none place-content-center rounded-sm text-muted-foreground/70 opacity-0 outline-none select-none group-hover/head:opacity-100 hover:bg-muted/50 hover:text-foreground focus-visible:opacity-100 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset pointer-coarse:opacity-100',
				grabbed && 'text-primary opacity-100'
			)}
			aria-label="Move column {column.header}"
			aria-roledescription="movable column"
			aria-describedby={instructionsId}
			aria-pressed={grabbed}
		>
			<GripVerticalIcon class="size-3" />
		</button>
	{/if}
	<DropdownMenu.Root
		onOpenChangeComplete={(open) => {
			if (open || !filterNext) return;
			filterNext = false;
			onAction('filter', trigger);
		}}
	>
		<DropdownMenu.Trigger
			bind:ref={trigger}
			class={cn(
				'flex h-full min-w-0 flex-1 items-center gap-1 px-2 whitespace-nowrap outline-none hover:bg-muted/50 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset aria-expanded:bg-muted',
				!pinned && 'pl-0.5',
				isNumeric(column) && 'justify-end'
			)}
		>
			{#if column.icon}<column.icon class="size-3.5 shrink-0" />{/if}
			<span class="truncate">{column.header}</span>
			{#if sorted === 'asc'}
				<ArrowUpIcon class="size-3 shrink-0" />
			{:else if sorted === 'desc'}
				<ArrowDownIcon class="size-3 shrink-0" />
			{/if}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="start" sideOffset={2} class="min-w-48">
			<DropdownMenu.Group>
				<DropdownMenu.Label>{column.header}</DropdownMenu.Label>
				<DropdownMenu.Item onSelect={() => onAction('asc', trigger)}>
					<ArrowUpIcon />Sort ascending
				</DropdownMenu.Item>
				<DropdownMenu.Item onSelect={() => onAction('desc', trigger)}>
					<ArrowDownIcon />Sort descending
				</DropdownMenu.Item>
				{#if sorted}
					<DropdownMenu.Item onSelect={() => onAction('clear-sort', trigger)}>
						<XIcon />Clear sort
					</DropdownMenu.Item>
				{/if}
				<DropdownMenu.Item onSelect={() => (filterNext = true)}>
					<ListFilterIcon />Filter
				</DropdownMenu.Item>
			</DropdownMenu.Group>
			<DropdownMenu.Separator />
			<DropdownMenu.Item disabled={pinned || first} onSelect={() => onAction('left', trigger)}>
				<ArrowLeftIcon />Move left
			</DropdownMenu.Item>
			<DropdownMenu.Item disabled={pinned || last} onSelect={() => onAction('right', trigger)}>
				<ArrowRightIcon />Move right
			</DropdownMenu.Item>
			<DropdownMenu.Item disabled={pinned} onSelect={() => onAction('hide', trigger)}>
				<EyeOffIcon />Hide
			</DropdownMenu.Item>
			{#if column.menuItems}
				<DropdownMenu.Separator />
				{@render column.menuItems()}
			{/if}
		</DropdownMenu.Content>
	</DropdownMenu.Root>
	{@render column.headerAddon?.()}
</span>
