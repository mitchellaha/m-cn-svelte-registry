<!-- The body, which scrolls. `ref` is a target for content portaled in from elsewhere; it is null while the panel is closed. -->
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
	data-slot="side-panel-content"
	class={cn('flex min-h-0 flex-1 flex-col overflow-y-auto', className)}
	{...restProps}
>
	{@render children?.()}
</div>
