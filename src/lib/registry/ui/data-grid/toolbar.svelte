<!-- A line of controls over the table. Takes no room while there is nothing in it. -->
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn, type WithElementRef } from '#lib/utils.js';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props();
</script>

<div
	bind:this={ref}
	data-slot="data-grid-toolbar"
	class={cn('flex flex-wrap items-center gap-2 not-has-[>*]:hidden', className)}
	{...restProps}
>
	{@render children?.()}
</div>
