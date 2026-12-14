<!-- The list or the calendar a cell opens to edit its value. One for the whole grid, anchored to the cell. -->
<script lang="ts" generics="T">
	import { parseDate } from '@internationalized/date';
	import { Calendar } from '#lib/components/ui/calendar/index.js';
	import * as Popover from '#lib/components/ui/popover/index.js';
	import { cn } from '#lib/utils.js';
	import { chipVariant, dayOf, isEmpty } from './logic.js';
	import OptionPicker from './option-picker.svelte';
	import type { CellValue, GridColumn } from './types.js';

	let {
		anchor,
		column,
		value,
		onPick,
		onClose,
		onReturn
	}: {
		/** The cell it opens from. Null closes it. */
		anchor: HTMLElement | null;
		column: GridColumn<T> | undefined;
		value: CellValue;
		onPick: (value: string) => void;
		onClose: () => void;
		/** Put the focus back on the cell. Not called when a press already put it elsewhere. */
		onReturn: () => void;
	} = $props();

	const isDate = $derived(column?.type === 'date' && !column.options);
	const day = $derived(isDate ? dayOf(value) : '');
</script>

<Popover.Root
	open={anchor !== null}
	onOpenChange={(open) => {
		if (!open) onClose();
	}}
>
	<!-- No focus trap: it would pull the focus back from the cell you press next. -->
	<Popover.Content
		trapFocus={false}
		customAnchor={anchor}
		align="start"
		sideOffset={2}
		class={cn('gap-0 p-0', isDate ? 'w-auto' : 'w-56')}
		onInteractOutside={(event) => {
			// A press on the cell itself is the cell's: its click closes the list.
			if (anchor?.contains(event.target as Node)) event.preventDefault();
		}}
		onkeydown={(event) => {
			// Without a trap Tab would leave for the end of the page. It leaves for the cell.
			if (event.key !== 'Tab' || isDate) return;
			event.preventDefault();
			onClose();
		}}
		onCloseAutoFocus={(event) => {
			event.preventDefault();
			const at = document.activeElement;
			if (!at || at === document.body || at.closest('[data-slot=popover-content]')) onReturn();
		}}
	>
		{#if anchor && isDate}
			<Calendar
				type="single"
				value={day ? parseDate(day) : undefined}
				onValueChange={(next) => {
					if (next) onPick(next.toString());
					else onClose();
				}}
				captionLayout="dropdown"
				initialFocus
			/>
		{:else if anchor && column?.options}
			<OptionPicker
				options={column.options}
				value={isEmpty(value) ? null : String(value)}
				variant={chipVariant(column)}
				aria-label={column.header}
				{onPick}
			/>
		{/if}
	</Popover.Content>
</Popover.Root>
