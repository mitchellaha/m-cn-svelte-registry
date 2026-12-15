<!-- The list or the calendar a cell opens to edit its value. One for the whole grid, anchored to the cell. -->
<script lang="ts" generics="T">
	import { parseDate } from '@internationalized/date';
	import { Calendar } from '#lib/components/ui/calendar/index.js';
	import * as Popover from '#lib/components/ui/popover/index.js';
	import { cn } from '#lib/utils.js';
	import { chipVariant, dayOf, editorOf, isEmpty } from './logic.js';
	import OptionPicker from './option-picker.svelte';
	import type { CellRef, CellValue, GridColumn } from './types.js';

	let {
		open,
		column,
		value,
		onPick,
		onClose,
		onReturn
	}: {
		/** The cell it is for, and its element. Null closes it. */
		open: (CellRef & { anchor: HTMLElement }) | null;
		column: GridColumn<T> | undefined;
		value: CellValue;
		onPick: (value: string) => void;
		onClose: () => void;
		/** Put the focus back on the cell. Not called when a press already put it elsewhere. */
		onReturn: (cell: CellRef) => void;
	} = $props();

	// Kept while it fades out, after `open` is gone.
	let last: CellRef | null = null;
	$effect.pre(() => {
		if (open) last = open;
	});

	const isDate = $derived(!!column && editorOf(column) === 'calendar');
	const day = $derived(isDate ? dayOf(value) : '');
</script>

<Popover.Root
	open={open !== null}
	onOpenChange={(next) => {
		if (!next) onClose();
	}}
>
	<!-- No focus trap: it would pull the focus back from the cell you press next. -->
	<Popover.Content
		trapFocus={false}
		customAnchor={open?.anchor}
		align="start"
		sideOffset={2}
		class={cn('gap-0 p-0', isDate ? 'w-auto' : 'w-56')}
		onInteractOutside={(event) => {
			// A press on the cell itself is the cell's: its click closes the list.
			if (open?.anchor.contains(event.target as Node)) event.preventDefault();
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
			if (!at || at === document.body || at.closest('[data-slot=popover-content]')) {
				if (last) onReturn(last);
			}
		}}
	>
		{#if open && isDate}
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
		{:else if open && column?.options}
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
