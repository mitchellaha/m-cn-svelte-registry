<!-- The top right: plain text, a button, a link or a menu. -->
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
	data-slot="metric-card-action"
	class={cn('flex shrink-0 items-center gap-2 text-xs text-muted-foreground', className)}
	{...restProps}
>
	{@render children?.()}
</div>
