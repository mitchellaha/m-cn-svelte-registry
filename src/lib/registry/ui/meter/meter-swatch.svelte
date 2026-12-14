<!-- A small square drawn like the part at `step`, for a legend or a list. Works outside a meter. -->
<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';
	import type { WithElementRef } from '#lib/utils.js';
	import type { MeterTone } from './meter.svelte';

	export type MeterSwatchProps = WithElementRef<
		Omit<HTMLAttributes<HTMLSpanElement>, 'children'>,
		HTMLSpanElement
	> & {
		/** The part's place in the bar, from 0. */
		step: number;
		/** Unset takes the tone of the meter around it, or gray outside one. */
		tone?: MeterTone;
		/** Full strength at any step, for a part with a tone of its own. */
		solid?: boolean;
	};
</script>

<script lang="ts">
	import { cn } from '#lib/utils.js';
	import { meterToneVariants } from './meter.svelte';
	import { shadeOf } from './shade.js';

	let {
		ref = $bindable(null),
		class: className,
		step,
		tone,
		solid = false,
		...restProps
	}: MeterSwatchProps = $props();
</script>

<span
	bind:this={ref}
	data-slot="meter-swatch"
	aria-hidden="true"
	class={cn(
		'relative size-2.5 shrink-0 overflow-hidden rounded-[calc(var(--radius-sm)/2)]',
		tone && meterToneVariants({ tone }),
		className
	)}
	{...restProps}
>
	<span
		class="absolute inset-0 bg-[var(--meter-tone,var(--muted-foreground))]"
		style:opacity={solid ? undefined : shadeOf(step)}
	></span>
</span>
