<!-- The name of the meter, and how much is used. While a part is picked out, that part instead. -->
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { type WithElementRef, cn } from '#lib/utils.js';
	import { useMeter } from './state.svelte.js';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props();

	const meter = useMeter();
</script>

<div
	bind:this={ref}
	data-slot="meter-header"
	class={cn('flex items-baseline justify-between gap-3 text-sm', className)}
	{...restProps}
>
	<span id={meter.labelId} class="min-w-0 truncate font-medium">{@render children?.()}</span>
	<!-- A long part name is cut short before its figures, or the meter's own name, give way. -->
	<span
		class={cn(
			'flex max-w-3/4 shrink-0 tabular-nums',
			meter.over && !meter.part ? 'text-destructive' : 'text-muted-foreground'
		)}
	>
		{#if meter.part}
			<span class="truncate">{meter.part.label}</span>
			<span class="shrink-0 whitespace-pre">{` · ${meter.figures(meter.part)}`}</span>
		{:else}
			{meter.readout}
		{/if}
	</span>
</div>
