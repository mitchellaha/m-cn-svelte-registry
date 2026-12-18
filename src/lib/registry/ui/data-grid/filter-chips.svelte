<script lang="ts" generics="T">
	import type { HTMLFieldsetAttributes } from 'svelte/elements';
	import CheckIcon from '@lucide/svelte/icons/check';
	import XIcon from '@lucide/svelte/icons/x';
	import { cn, type WithElementRef } from '#lib/utils.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as ButtonGroup from '#lib/components/ui/button-group/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import {
		LIST_OPERATORS,
		OPERATOR_LABELS,
		VALUELESS,
		chipVariant,
		filterValueLabel,
		isFilterable,
		keepsValue,
		listOf,
		operatorLabel,
		operatorsFor,
		shownOperator,
		optionOf
	} from './logic.js';
	import Chip from './chip.svelte';
	import type { ColumnFilter, FilterOperator, GridColumn } from './types.js';

	/**
	 * The active filters above the grid, each a segmented row like the `filter-bar` block. The
	 * column segment switches the column, the condition segment switches the operator (at once
	 * when the value still fits), the value segment opens the filter, and × removes it. Not the
	 * `filter-bar` block: these filters are the table's own (kept in views), edited in one shared
	 * popup, and a row ends in remove, not a menu.
	 */
	let {
		ref = $bindable(null),
		class: className,
		filters = $bindable(),
		columns,
		onOpen,
		...restProps
	}: WithElementRef<Omit<HTMLFieldsetAttributes, 'children'>, HTMLFieldSetElement> & {
		/** Bindable: a chip changes or removes its filter. */
		filters: ColumnFilter[];
		columns: GridColumn<T>[];
		/** Open the form of a filter: as it is, or with `start` on another column or operator with no value yet. */
		onOpen: (
			filter: ColumnFilter,
			anchor: HTMLElement,
			columnId: string,
			start?: { operator: FilterOperator; value: string }
		) => void;
	} = $props();

	const replace = (next: ColumnFilter) => {
		filters = filters.map((f) => (f.id === next.id ? next : f));
	};

	const groups: Record<string, HTMLElement | null> = $state({});
	// The filter popup takes focus, so it waits until the menu has closed and given focus back.
	let next: (() => void) | null = null;
	const afterClose = (open: boolean) => {
		if (open || !next) return;
		const run = next;
		next = null;
		run();
	};

	function switchColumn(filter: ColumnFilter, column: GridColumn<T>) {
		if (column.id === filter.columnId) return;
		const anchor = groups[filter.id];
		if (anchor)
			next = () =>
				onOpen(filter, anchor, column.id, { operator: operatorsFor(column)[0], value: '' });
	}

	function switchOperator(filter: ColumnFilter, operator: FilterOperator) {
		if (operator === shownOperator(filter)) return;
		if (VALUELESS.has(operator)) return replace({ ...filter, operator, value: '' });
		const anchor = groups[filter.id];
		if (!anchor) return;
		// "between" on a range that reads "at least": the same filter, so open it to set the other end.
		if (operator === filter.operator) next = () => onOpen(filter, anchor, filter.columnId);
		else if (keepsValue(filter.operator, operator)) replace({ ...filter, operator });
		else next = () => onOpen(filter, anchor, filter.columnId, { operator, value: '' });
	}

	// Tag and person columns show their picks as chips, two at most.
	const chipped = (column: GridColumn<T>, filter: ColumnFilter) =>
		LIST_OPERATORS.has(filter.operator) && (column.type === 'tag' || column.type === 'person');
</script>

{#if filters.length}
	<fieldset
		bind:this={ref}
		data-slot="data-grid-filter-chips"
		class={cn('flex min-w-0 shrink-0 flex-wrap items-center gap-1.5 text-xs', className)}
		{...restProps}
	>
		<legend class="sr-only">Active filters</legend>
		{#each filters as filter (filter.id)}
			{@const column = columns.find((c) => c.id === filter.columnId)}
			{#if column}
				<span
					bind:this={groups[filter.id]}
					class="max-w-full transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none starting:scale-95 starting:opacity-0"
				>
					<ButtonGroup.Root class="max-w-full">
						<DropdownMenu.Root onOpenChangeComplete={afterClose}>
							<DropdownMenu.Trigger>
								{#snippet child({ props })}
									<Button
										{...props}
										variant="outline"
										class="bg-muted/50 dark:bg-muted/50"
										aria-label="Filter column: {column.header}"
									>
										{#if column.icon}<column.icon class="-ml-0.5" />{/if}
										{column.header}
									</Button>
								{/snippet}
							</DropdownMenu.Trigger>
							<DropdownMenu.Content align="start" class="max-h-80 w-44">
								<DropdownMenu.Label>Column</DropdownMenu.Label>
								<!-- The filter's own column stays listed, even one a view filtered that is not filterable. -->
								{#each columns.filter((o) => o.id === column.id || isFilterable(o)) as option (option.id)}
									<DropdownMenu.Item onSelect={() => switchColumn(filter, option)}>
										{#if option.icon}<option.icon />{/if}
										{option.header}
										{#if option.id === column.id}<CheckIcon class="ml-auto" />{/if}
									</DropdownMenu.Item>
								{/each}
							</DropdownMenu.Content>
						</DropdownMenu.Root>

						<DropdownMenu.Root onOpenChangeComplete={afterClose}>
							<DropdownMenu.Trigger>
								{#snippet child({ props })}
									<Button
										{...props}
										variant="outline"
										class="text-muted-foreground"
										aria-label="Condition: {operatorLabel(filter)}"
									>
										{operatorLabel(filter)}
									</Button>
								{/snippet}
							</DropdownMenu.Trigger>
							<DropdownMenu.Content align="start" class="w-48">
								{#each operatorsFor(column) as operator (operator)}
									<DropdownMenu.Item onSelect={() => switchOperator(filter, operator)}>
										{OPERATOR_LABELS[operator]}
										{#if operator === shownOperator(filter)}<CheckIcon class="ml-auto" />{/if}
									</DropdownMenu.Item>
								{/each}
							</DropdownMenu.Content>
						</DropdownMenu.Root>

						{#if !VALUELESS.has(filter.operator)}
							<Button
								variant="outline"
								class="min-w-0 gap-1"
								aria-label="Edit {column.header} filter value"
								onclick={(event) => onOpen(filter, event.currentTarget, filter.columnId)}
							>
								{#if chipped(column, filter)}
									{@const picked = listOf(filter.value)}
									{#each picked.slice(0, 2) as value (value)}
										{@const option = optionOf(column, value)}
										<Chip
											variant={chipVariant(column)}
											label={option?.label ?? value}
											tone={option?.tone}
										/>
									{/each}
									{#if picked.length > 2}
										<span class="text-muted-foreground tabular-nums">+{picked.length - 2}</span>
									{/if}
								{:else}
									<span class="max-w-48 truncate">
										{filterValueLabel(column, filter.value) || '…'}
									</span>
								{/if}
							</Button>
						{/if}

						<Button
							variant="outline"
							size="icon"
							class="text-muted-foreground"
							aria-label="Remove filter {column.header}"
							onclick={() => {
								filters = filters.filter((f) => f.id !== filter.id);
							}}
						>
							<XIcon />
						</Button>
					</ButtonGroup.Root>
				</span>
			{/if}
		{/each}
		<Button
			variant="ghost"
			class="ml-auto text-muted-foreground"
			onclick={() => {
				filters = [];
			}}
		>
			Reset
		</Button>
	</fieldset>
{/if}
