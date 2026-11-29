<script lang="ts" module>
	import type { Component, Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { type VariantProps, tv } from 'tailwind-variants';
	import type { WithElementRef } from '#lib/utils.js';
	import type { DeltaPillProps } from '$lib/registry/ui/delta-pill/index.js';

	// Paired shades, written out in full: -600 on white, -400 on black.
	export const metricCardVariants = tv({
		variants: {
			tone: {
				neutral: 'text-muted-foreground',
				pink: 'text-pink-600 dark:text-pink-400',
				orange: 'text-orange-600 dark:text-orange-400',
				amber: 'text-amber-600 dark:text-amber-400',
				lime: 'text-lime-600 dark:text-lime-400',
				emerald: 'text-emerald-600 dark:text-emerald-400',
				sky: 'text-sky-600 dark:text-sky-400',
				violet: 'text-violet-600 dark:text-violet-400'
			}
		},
		defaultVariants: { tone: 'neutral' }
	});

	export type MetricCardTone = NonNullable<VariantProps<typeof metricCardVariants>['tone']>;

	/** The change from a prior figure, drawn by `DeltaPill`: a %, points for a rate, or with `change: 'absolute'` the gap and a unit. */
	export type MetricCardDelta = Pick<
		DeltaPillProps,
		'value' | 'prior' | 'windows' | 'change' | 'unit' | 'format' | 'formatOptions' | 'lowerIsBetter'
	>;

	export type MetricCardProps = WithElementRef<HTMLAttributes<HTMLDivElement>> & {
		title: string;
		icon?: Component;
		/** Colours the icon and the chart (the chart draws in `currentColor`). */
		tone?: MetricCardTone;
		/** Small text at the top right, such as "Today · kW". */
		meta?: string;
		/** With href or onOpen the meta becomes a link or button with a chevron. */
		href?: string;
		onOpen?: () => void;
		/** The headline figure, already formatted. */
		value: string;
		unit?: string;
		delta?: MetricCardDelta;
		caption?: string;
		/** Any chart. Sits under the figure and caption. */
		chart?: Snippet;
	};
</script>

<script lang="ts">
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import { cn } from '#lib/utils.js';
	import { DeltaPill } from '$lib/registry/ui/delta-pill/index.js';

	let {
		ref = $bindable(null),
		class: className,
		title,
		icon: Icon,
		tone = 'neutral',
		meta,
		href,
		onOpen,
		value,
		unit,
		delta,
		caption,
		chart,
		...restProps
	}: MetricCardProps = $props();

	const toneClass = $derived(metricCardVariants({ tone }));
	const linked = $derived(!!href || !!onOpen);
	const LINK =
		'flex shrink-0 cursor-pointer items-center gap-2 rounded-md text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50';
</script>

{#snippet open()}
	{#if meta}<span>{meta}</span>{/if}
	<ChevronRightIcon class="size-4" />
{/snippet}

<div
	bind:this={ref}
	data-slot="metric-card"
	data-tone={tone}
	class={cn(
		'flex min-w-0 flex-col gap-1 rounded-lg border bg-card p-4 text-left text-card-foreground',
		className
	)}
	{...restProps}
>
	<div class="flex items-center justify-between gap-3">
		<h3 class="flex min-w-0 items-center gap-2 font-medium">
			{#if Icon}<Icon class={cn('size-4 shrink-0', toneClass)} />{/if}
			<span class="truncate">{title}</span>
		</h3>
		{#if linked}
			{#if href}
				<!-- eslint-disable svelte/no-navigation-without-resolve -->
				<a
					{href}
					onclick={(e) => {
						// Modified clicks on a link belong to the browser.
						if (!onOpen || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
						e.preventDefault();
						onOpen();
					}}
					aria-label="Open {title}"
					class={LINK}
				>
					{@render open()}
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			{:else}
				<button type="button" onclick={onOpen} aria-label="Open {title}" class={LINK}>
					{@render open()}
				</button>
			{/if}
		{:else if meta}
			<span class="shrink-0 text-xs text-muted-foreground">{meta}</span>
		{/if}
	</div>

	<div class="flex min-w-0 flex-col gap-1">
		<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
			<p class="flex items-baseline gap-1.5">
				<span class="text-2xl font-semibold tracking-tight tabular-nums">{value}</span>
				{#if unit}<span class="text-sm text-muted-foreground">{unit}</span>{/if}
			</p>
			{#if delta}<DeltaPill {...delta} />{/if}
		</div>
		{#if caption}<p class="text-sm text-muted-foreground">{caption}</p>{/if}
	</div>

	{#if chart}
		<div class={cn('mt-auto min-w-0 pt-2', toneClass)}>{@render chart()}</div>
	{/if}
</div>
