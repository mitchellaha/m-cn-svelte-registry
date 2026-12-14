<!-- An icon inside takes the tone. Laid out inline, not flex, so a long title ends in an ellipsis. -->
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { type WithElementRef, cn } from '#lib/utils.js';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLHeadingElement>> = $props();
</script>

<h3
	bind:this={ref}
	data-slot="metric-card-title"
	class={cn(
		"cn-font-heading min-w-0 truncate text-sm font-medium [&_svg]:me-1 [&_svg]:inline-block [&_svg]:align-[-0.15em] [&_svg]:text-(--metric-card-tone) [&_svg:not([class*='size-'])]:size-4",
		className
	)}
	{...restProps}
>
	{@render children?.()}
</h3>
