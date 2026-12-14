<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn, type WithElementRef } from '#lib/utils.js';

	/** The bordered panel the toolbar and the table sit in: a grid block's root. */
	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props();
</script>

<div
	bind:this={ref}
	data-slot="data-grid-panel"
	class={cn(
		// bg-background matches the grid's opaque cells; p-3 suits a dense grid.
		'rounded-lg border bg-background p-3',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</div>
