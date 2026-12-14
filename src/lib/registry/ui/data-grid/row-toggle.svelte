<script lang="ts">
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import { Button, type ButtonProps } from '#lib/components/ui/button/index.js';
	import { cn } from '#lib/utils.js';

	/** The expand button in a row's first cell. Plain props, so any table library can drive it. */
	let {
		expanded,
		label,
		ref = $bindable(null),
		class: className,
		...restProps
	}: Omit<ButtonProps, 'href' | 'children' | 'ref'> & {
		ref?: HTMLButtonElement | null;
		expanded: boolean;
		/** Accessible name, e.g. "Collapse Cash". */
		label: string;
	} = $props();
</script>

<Button
	bind:ref
	variant="ghost"
	size="icon-xs"
	data-grid="row-toggle"
	class={cn(
		// Pulls the icon to the cell's text edge; blocks' placeholders mirror it.
		'-ms-1.5',
		className
	)}
	aria-label={label}
	aria-expanded={expanded}
	{...restProps}
>
	<ChevronRightIcon
		class={cn('transition-transform motion-reduce:transition-none', expanded && 'rotate-90')}
	/>
</Button>
