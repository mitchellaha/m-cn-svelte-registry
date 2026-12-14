<!-- A tinted tag at the top right, such as "6 invoices". -->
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
	data-slot="stat-card-count"
	class={cn(
		'ms-auto shrink-0 rounded-md bg-(--stat-card-tint) px-1.5 py-0.5 text-xs font-medium text-(--stat-card-text) tabular-nums ring-1 ring-(--stat-card-line) ring-inset',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</span>
