<!-- One step back or forward. The same as ⌘Z and ⇧⌘Z while the focus is in the grid. -->
<script lang="ts">
	import { tick } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import RedoIcon from '@lucide/svelte/icons/redo-2';
	import UndoIcon from '@lucide/svelte/icons/undo-2';
	import { Button } from '#lib/components/ui/button/index.js';
	import { cn, type WithElementRef } from '#lib/utils.js';
	import { useDataGrid } from './state.svelte.js';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: WithElementRef<Omit<HTMLAttributes<HTMLDivElement>, 'children'>> = $props();

	const grid = useDataGrid();
	let undo = $state<HTMLElement | null>(null);
	let redo = $state<HTMLElement | null>(null);

	// A button that just ran out would drop the focus; the other one has a step to take.
	async function step(way: 'undo' | 'redo') {
		grid[way]();
		await tick();
		if (way === 'undo' && !grid.canUndo) redo?.focus();
		if (way === 'redo' && !grid.canRedo) undo?.focus();
	}
</script>

<div
	bind:this={ref}
	data-slot="data-grid-undo-redo"
	class={cn('flex shrink-0', className)}
	{...restProps}
>
	<Button
		variant="ghost"
		size="icon-sm"
		bind:ref={undo}
		aria-label="Undo"
		title="Undo"
		disabled={!grid.canUndo}
		onclick={() => step('undo')}
	>
		<UndoIcon />
	</Button>
	<Button
		variant="ghost"
		size="icon-sm"
		bind:ref={redo}
		aria-label="Redo"
		title="Redo"
		disabled={!grid.canRedo}
		onclick={() => step('redo')}
	>
		<RedoIcon />
	</Button>
</div>
