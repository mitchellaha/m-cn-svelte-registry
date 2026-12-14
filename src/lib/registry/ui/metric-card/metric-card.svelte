<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';
	import { type VariantProps, tv } from 'tailwind-variants';
	import type { WithElementRef } from '#lib/utils.js';

	// The parts read the tone and the spacing from CSS variables, so they need no context.
	// Paired shades, written out in full: -600 on white, -400 on black.
	export const metricCardVariants = tv({
		base: 'flex min-w-0 flex-col gap-1 overflow-hidden rounded-lg border bg-card py-(--metric-card-spacing) text-left text-card-foreground [--metric-card-spacing:--spacing(4)]',
		variants: {
			tone: {
				neutral: '[--metric-card-tone:var(--muted-foreground)]',
				pink: '[--metric-card-tone:var(--color-pink-600)] dark:[--metric-card-tone:var(--color-pink-400)]',
				orange:
					'[--metric-card-tone:var(--color-orange-600)] dark:[--metric-card-tone:var(--color-orange-400)]',
				amber:
					'[--metric-card-tone:var(--color-amber-600)] dark:[--metric-card-tone:var(--color-amber-400)]',
				lime: '[--metric-card-tone:var(--color-lime-600)] dark:[--metric-card-tone:var(--color-lime-400)]',
				emerald:
					'[--metric-card-tone:var(--color-emerald-600)] dark:[--metric-card-tone:var(--color-emerald-400)]',
				sky: '[--metric-card-tone:var(--color-sky-600)] dark:[--metric-card-tone:var(--color-sky-400)]',
				violet:
					'[--metric-card-tone:var(--color-violet-600)] dark:[--metric-card-tone:var(--color-violet-400)]'
			}
		},
		defaultVariants: { tone: 'neutral' }
	});

	export type MetricCardTone = NonNullable<VariantProps<typeof metricCardVariants>['tone']>;

	export type MetricCardProps = WithElementRef<HTMLAttributes<HTMLDivElement>> & {
		/** Colours the icon, the chart and the breakdown. */
		tone?: MetricCardTone;
	};
</script>

<script lang="ts">
	import { cn } from '#lib/utils.js';

	let {
		ref = $bindable(null),
		class: className,
		tone = 'neutral',
		children,
		...restProps
	}: MetricCardProps = $props();
</script>

<div
	bind:this={ref}
	data-slot="metric-card"
	data-tone={tone}
	class={cn(metricCardVariants({ tone }), className)}
	{...restProps}
>
	{@render children?.()}
</div>
