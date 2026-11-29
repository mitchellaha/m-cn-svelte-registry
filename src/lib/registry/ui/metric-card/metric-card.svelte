<script lang="ts" module>
	import type { Component, Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { tv } from 'tailwind-variants';
	import type { WithElementRef } from '#lib/utils.js';

	// Paired shades, written out in full: -600 on white, -400 on black.
	export const metricCardVariants = tv({
		base: '',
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

	export type MetricCardTone =
		'neutral' | 'pink' | 'orange' | 'amber' | 'lime' | 'emerald' | 'sky' | 'violet';

	/** A change badge. The tone is yours to set: a price going up is bad, output going up is good. */
	export type MetricCardDelta = {
		/** Already formatted, such as "57%", "0.5 kW" or "6 pts". */
		text: string;
		direction: 'up' | 'down' | 'flat';
		tone: 'good' | 'bad' | 'neutral';
	};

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
		/** Any chart. Sits on the right from `md` up, under the figure below it. */
		chart?: Snippet;
	};
</script>

<script lang="ts">
	import ArrowDownIcon from '@lucide/svelte/icons/arrow-down';
	import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
	import ArrowUpIcon from '@lucide/svelte/icons/arrow-up';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import { cn } from '#lib/utils.js';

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
	const DELTA_TONES = {
		good: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
		bad: 'bg-orange-500/15 text-orange-700 dark:text-orange-400',
		neutral: 'bg-muted text-muted-foreground'
	};
	const DeltaIcon = $derived(
		delta?.direction === 'up'
			? ArrowUpIcon
			: delta?.direction === 'down'
				? ArrowDownIcon
				: ArrowRightIcon
	);
	const linked = $derived(!!href || !!onOpen);
</script>

<div
	bind:this={ref}
	data-slot="metric-card"
	data-tone={tone}
	class={cn(
		'grid gap-x-8 gap-y-4 rounded-2xl border bg-card p-5 text-card-foreground md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]',
		className
	)}
	{...restProps}
>
	<div class="flex items-center justify-between gap-3 md:col-span-2">
		<h3 class="flex min-w-0 items-center gap-2 text-sm font-medium text-muted-foreground">
			{#if Icon}<Icon class={cn('size-4 shrink-0', toneClass)} />{/if}
			<span class="truncate">{title}</span>
		</h3>
		{#if linked}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<svelte:element
				this={href ? 'a' : 'button'}
				{href}
				type={href ? undefined : 'button'}
				role={href ? 'link' : 'button'}
				tabindex="0"
				onclick={(e: MouseEvent) => {
					if (!onOpen) return;
					// Modified clicks on a link belong to the browser.
					if (href && (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0)) return;
					if (href) e.preventDefault();
					onOpen();
				}}
				aria-label="Open {title}"
				class="flex shrink-0 cursor-pointer items-center gap-2 rounded-md text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
			>
				{#if meta}<span>{meta}</span>{/if}
				<ChevronRightIcon class="size-4" />
			</svelte:element>
		{:else if meta}
			<span class="shrink-0 text-xs text-muted-foreground">{meta}</span>
		{/if}
	</div>

	<div class="flex min-w-0 flex-col justify-center gap-2">
		<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
			<p class="flex items-baseline gap-1.5">
				<span class="text-4xl font-medium tracking-tight tabular-nums">{value}</span>
				{#if unit}<span class="text-sm text-muted-foreground">{unit}</span>{/if}
			</p>
			{#if delta}
				<span
					class={cn(
						'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums [&_svg]:size-3',
						DELTA_TONES[delta.tone]
					)}
				>
					<DeltaIcon aria-hidden="true" />
					<span class="sr-only">{delta.direction}</span>
					{delta.text}
				</span>
			{/if}
		</div>
		{#if caption}<p class="text-sm text-muted-foreground">{caption}</p>{/if}
	</div>

	{#if chart}
		<div class={cn('min-w-0', toneClass)}>{@render chart()}</div>
	{/if}
</div>
