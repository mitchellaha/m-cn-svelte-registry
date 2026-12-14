<!-- The figure, already formatted. A Unit and a Delta Pill sit beside it. -->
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
	data-slot="metric-card-value"
	class={cn(
		'flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-2xl font-semibold tracking-tight tabular-nums *:data-[slot=delta-pill]:ms-1.5 *:data-[slot=delta-pill]:self-center *:data-[slot=delta-pill]:tracking-normal',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</div>
