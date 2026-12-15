<!-- What the grid has to say: the sum of the selected cells, or else what the last change did.
     One place for both, so neither moves anything. -->
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn, type WithElementRef } from '#lib/utils.js';
	import { useGrid } from './state.svelte.js';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: WithElementRef<Omit<HTMLAttributes<HTMLDivElement>, 'children'>> = $props();

	const grid = useGrid();
	const block = $derived(grid.block);
</script>

{#snippet figure(name: string, value: string)}
	<span class="text-muted-foreground">{name}</span>
	<span class="me-2 font-medium text-foreground last:me-0">{value}</span>
{/snippet}

<div
	bind:this={ref}
	data-slot="data-grid-status"
	aria-live="polite"
	title={block ? undefined : grid.note}
	class={cn(
		'min-w-0 flex-1 truncate text-end text-xs text-muted-foreground tabular-nums max-lg:sr-only',
		className
	)}
	{...restProps}
>
	{#if block}
		<span class="me-2">{block.cells.toLocaleString('en-US')} cells</span>
		{#if block.figures}
			{@render figure('Sum', block.figures.sum)}
			{@render figure('Average', block.figures.average)}
		{/if}
	{:else}
		{grid.note}
	{/if}
</div>
