<!-- A Meter of the breakdown's lines. -->
<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';
	import type { WithElementRef } from '#lib/utils.js';

	export type MetricCardBreakdownBarProps = WithElementRef<
		Omit<HTMLAttributes<HTMLDivElement>, 'children'>
	> & {
		/**
		 * Hides the bar from assistive tech and the Tab order, because a list or table beside it has
		 * the same figures. Set it to false, with an `aria-label`, when the bar stands alone.
		 */
		decorative?: boolean;
	};
</script>

<script lang="ts">
	import { cn } from '#lib/utils.js';
	import * as Meter from '$lib/registry/ui/meter/index.js';
	import { useBreakdown } from './breakdown.svelte.js';

	let {
		ref = $bindable(null),
		class: className,
		decorative = true,
		'aria-label': label,
		...restProps
	}: MetricCardBreakdownBarProps = $props();

	const breakdown = useBreakdown();
</script>

<Meter.Root
	bind:ref
	data-slot="metric-card-breakdown-bar"
	parts={breakdown.lines}
	format={breakdown.format}
	bind:active={() => breakdown.lit, (label) => (breakdown.hovered = label)}
	class={cn('w-auto px-(--metric-card-spacing) [--meter-tone:var(--metric-card-tone)]', className)}
	{...restProps}
>
	<Meter.Bar {decorative} aria-label={label} />
</Meter.Root>
