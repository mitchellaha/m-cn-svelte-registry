<!--
  The lines that add up to the figure. Sits after Content and holds what its parts share; put a
  BreakdownBar, a BreakdownList, a shadcn Table or a chart inside, in any order.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import type { WithElementRef } from '#lib/utils.js';
	import type { DeltaFormat, DeltaFormatOptions } from '$lib/registry/ui/delta-pill/index.js';
	import type { BreakdownState, MetricCardLine } from './breakdown.svelte.js';

	export type MetricCardBreakdownProps = WithElementRef<
		Omit<HTMLAttributes<HTMLDivElement>, 'children'>
	> & {
		/** Drawn in the order given, so pass the biggest first. They should add up to the figure. */
		lines: MetricCardLine[];
		/** How the lines are formatted. */
		format?: DeltaFormat;
		formatOptions?: DeltaFormatOptions;
		/** The label of the selected line. */
		selected?: string | null;
		/** The parts. Takes the shared state, for a table or a part of your own. */
		children?: Snippet<[BreakdownState]>;
	};
</script>

<script lang="ts">
	import { cn } from '#lib/utils.js';
	import { BreakdownState as State, setBreakdown } from './breakdown.svelte.js';

	let {
		ref = $bindable(null),
		class: className,
		lines,
		format = 'number',
		formatOptions,
		selected = $bindable(null),
		children,
		...restProps
	}: MetricCardBreakdownProps = $props();

	const breakdown = new State({
		get lines() {
			return lines;
		},
		get format() {
			return format;
		},
		get formatOptions() {
			return formatOptions;
		},
		get selected() {
			return selected;
		},
		set selected(label) {
			selected = label;
		}
	});
	setBreakdown(breakdown);
</script>

<div
	bind:this={ref}
	data-slot="metric-card-breakdown"
	class={cn(
		'mt-2 flex flex-col gap-2.5 text-sm *:data-[slot=metric-card-chart]:px-(--metric-card-spacing)',
		// A table runs to the card's edges, with its outer cells on the card's padding.
		'*:data-[slot=table-container]:border-t [&_tr>*:first-child]:ps-(--metric-card-spacing) [&_tr>*:last-child]:pe-(--metric-card-spacing)',
		// So do selectable lines. Either one, when last, also closes the gap at the bottom.
		'last:has-[>[data-flush]:last-child]:-mb-(--metric-card-spacing) last:has-[>[data-slot=table-container]:last-child]:-mb-(--metric-card-spacing)',
		className
	)}
	{...restProps}
>
	{@render children?.(breakdown)}
</div>
