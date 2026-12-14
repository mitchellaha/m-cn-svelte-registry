<!-- With a chart inside it fills the card, so charts line up at the bottom of a row of cards. -->
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { type WithElementRef, cn } from '#lib/utils.js';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props();
</script>

<div
	bind:this={ref}
	data-slot="metric-card-content"
	class={cn(
		'flex min-w-0 flex-col gap-1 px-(--metric-card-spacing) has-data-[slot=metric-card-chart]:flex-1',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</div>
