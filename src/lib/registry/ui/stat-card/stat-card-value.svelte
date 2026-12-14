<!-- The figure, already formatted. -->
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
	data-slot="stat-card-value"
	class={cn('text-2xl font-semibold tracking-tight tabular-nums', className)}
	{...restProps}
>
	{@render children?.()}
</span>
