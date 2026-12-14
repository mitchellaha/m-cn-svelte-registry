<!-- The bar at the top. Buttons of your own go between the Title and the Close. -->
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
	data-slot="side-panel-header"
	class={cn('flex h-12 shrink-0 items-center gap-1 border-b ps-4 pe-2', className)}
	{...restProps}
>
	{@render children?.()}
</div>
