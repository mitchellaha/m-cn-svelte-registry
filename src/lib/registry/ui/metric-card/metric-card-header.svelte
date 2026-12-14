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
	data-slot="metric-card-header"
	class={cn('flex items-center justify-between gap-3 px-(--metric-card-spacing)', className)}
	{...restProps}
>
	{@render children?.()}
</div>
