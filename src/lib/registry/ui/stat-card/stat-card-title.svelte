<!-- The name of the figure, after a dot in the tone. -->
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
	data-slot="stat-card-title"
	class={cn('cn-font-heading flex min-w-0 items-center gap-2 text-sm font-medium', className)}
	{...restProps}
>
	<span class="size-2 shrink-0 rounded-full bg-(--stat-card-tone)" aria-hidden="true"></span>
	<span class="truncate">{@render children?.()}</span>
</span>
