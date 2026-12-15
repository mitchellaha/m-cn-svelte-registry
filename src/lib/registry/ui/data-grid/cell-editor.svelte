<!-- The input a cell opens to type in. It covers the cell, and grows with a long text. -->
<script lang="ts" generics="T">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils.js';
	import { caretKeys, inputAttrs, inputKind, isNumeric } from './logic.js';
	import type { GridColumn } from './types.js';

	let {
		column,
		value = $bindable(),
		onSubmit,
		onkeydown,
		...restProps
	}: Omit<HTMLInputAttributes, 'value' | 'class' | 'type'> & {
		column: GridColumn<T>;
		/** Bindable. */
		value: string;
		/** Enter. */
		onSubmit: () => void;
	} = $props();

	function focus(input: HTMLInputElement) {
		// The cell is in view already; Chrome would center it for being a pixel over the edge.
		input.focus({ preventScroll: true });
		input.setSelectionRange(input.value.length, input.value.length);
	}
</script>

<form
	class="absolute -top-px -left-px z-20 flex h-[calc(100%+2px)] w-max max-w-85 min-w-[calc(100%+2px)] cursor-text items-center rounded-sm border border-primary bg-background px-2 text-foreground"
	onsubmit={(event) => {
		event.preventDefault();
		onSubmit();
	}}
>
	<input
		bind:value
		{@attach focus}
		{...inputAttrs(inputKind(column))}
		enterkeyhint="done"
		placeholder={column.placeholder}
		class={cn(
			'h-full w-full min-w-20 bg-transparent outline-none pointer-coarse:text-base',
			isNumeric(column) && 'text-right tabular-nums'
		)}
		{...restProps}
		onkeydown={(event) => {
			// Keys typed here do not reach the grid.
			event.stopPropagation();
			if (!caretKeys(event)) onkeydown?.(event);
		}}
	/>
</form>
