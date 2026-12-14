<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { type VariantProps, tv } from 'tailwind-variants';
	import type { WithElementRef } from '#lib/utils.js';

	export const periodTrackFillVariants = tv({
		base: 'absolute inset-y-0 rounded-full',
		variants: {
			tone: {
				neutral: 'bg-muted-foreground/50',
				red: 'bg-red-600 dark:bg-red-400',
				amber: 'bg-amber-600 dark:bg-amber-400',
				violet: 'bg-violet-600 dark:bg-violet-400',
				emerald: 'bg-emerald-600 dark:bg-emerald-400',
				sky: 'bg-sky-600 dark:bg-sky-400'
			},
			faded: { true: 'opacity-45' }
		},
		defaultVariants: { tone: 'neutral' }
	});

	export type PeriodTrackTone = NonNullable<VariantProps<typeof periodTrackFillVariants>['tone']>;

	/** One bar. `start` and `end` are in any unit you like (timestamps, day numbers), the same for every period and segment. */
	export type PeriodTrackPeriod = { label: string; start: number; end: number };

	/** A filled stretch. It may cross several periods; each bar shows the part that falls inside it. */
	export type PeriodTrackSegment = {
		start: number;
		end: number;
		tone?: PeriodTrackTone;
		/** Drawn lighter, for the part that leads up to the main stretch. */
		faded?: boolean;
	};

	export type PeriodTrackProps = WithElementRef<HTMLAttributes<HTMLDivElement>> & {
		periods: PeriodTrackPeriod[];
		segments: PeriodTrackSegment[];
		/** Shown after the last bar, such as a status icon. */
		marker?: Snippet;
		/** Hides the labels under the bars. */
		hideLabels?: boolean;
		/** Pulls the labels up against the bars, for a dense row. */
		dense?: boolean;
	};

	/** Where a segment falls inside a period, as left and width percentages, or null when it misses. */
	export function placeSegment(period: PeriodTrackPeriod, segment: PeriodTrackSegment) {
		const span = period.end - period.start;
		const from = Math.max(segment.start, period.start);
		const to = Math.min(segment.end, period.end);
		if (span <= 0 || to <= from) return null;
		return { left: ((from - period.start) / span) * 100, width: ((to - from) / span) * 100 };
	}
</script>

<script lang="ts">
	import { cn } from '#lib/utils.js';

	let {
		ref = $bindable(null),
		class: className,
		periods,
		segments,
		marker,
		hideLabels = false,
		dense = false,
		...restProps
	}: PeriodTrackProps = $props();
</script>

<!-- Bars and the marker share the first grid row, labels take the second, so the marker centres on the bars at any label size. -->
<div
	bind:this={ref}
	data-slot="period-track"
	role={restProps['aria-label'] ? 'img' : undefined}
	class={cn('grid min-w-0 items-center gap-x-1.5', dense ? 'gap-y-0' : 'gap-y-1.5', className)}
	style:grid-template-columns="repeat({periods.length}, minmax(0, 1fr)){marker ? ' auto' : ''}"
	{...restProps}
>
	{#each periods as period, col (col)}
		<div
			data-slot="period-track-period"
			class="relative h-1 overflow-hidden rounded-full bg-muted"
			style:grid-area="1 / {col + 1}"
		>
			{#each segments as segment, i (i)}
				{@const place = placeSegment(period, segment)}
				{#if place}
					<span
						class={periodTrackFillVariants({ tone: segment.tone, faded: segment.faded })}
						style:left="{place.left}%"
						style:width="{place.width}%"
					></span>
				{/if}
			{/each}
		</div>
		{#if !hideLabels}
			<span
				data-slot="period-track-label"
				class={cn('truncate text-xs text-muted-foreground', dense && 'leading-3.5')}
				style:grid-area="2 / {col + 1}"
			>
				{period.label}
			</span>
		{/if}
	{/each}
	{#if marker}
		<span
			data-slot="period-track-marker"
			class="ml-1.5 flex"
			style:grid-area="1 / {periods.length + 1}"
		>
			{@render marker()}
		</span>
	{/if}
</div>
