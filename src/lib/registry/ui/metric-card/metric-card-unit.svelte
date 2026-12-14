<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { type WithElementRef, cn } from '#lib/utils.js';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLSpanElement>> = $props();
</script>

<span
	bind:this={ref}
	data-slot="metric-card-unit"
	class={cn('text-sm font-normal tracking-normal text-muted-foreground', className)}
	{...restProps}
>
	{@render children?.()}
</span>
