<!-- Any chart. One drawn in `currentColor` takes the tone. -->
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
	data-slot="metric-card-chart"
	class={cn('mt-auto min-w-0 pt-2 text-(--metric-card-tone)', className)}
	{...restProps}
>
	{@render children?.()}
</div>
