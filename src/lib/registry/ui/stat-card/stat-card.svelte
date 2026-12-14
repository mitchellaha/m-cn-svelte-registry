<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';
	import { type VariantProps, tv } from 'tailwind-variants';
	import type { WithElementRef } from '#lib/utils.js';

	// The parts read the tone from CSS variables, so they need no context: `tone` for the dot, and
	// `text`, `tint` and `line` for the count. Written out in full, so Tailwind finds them.
	export const statCardVariants = tv({
		base: 'flex min-w-0 flex-col gap-1 rounded-lg border bg-card p-4 text-left text-card-foreground',
		variants: {
			tone: {
				neutral:
					'[--stat-card-line:var(--border)] [--stat-card-text:var(--muted-foreground)] [--stat-card-tint:var(--muted)] [--stat-card-tone:var(--muted-foreground)]',
				red: '[--stat-card-tone:var(--color-red-600)] [--stat-card-text:var(--color-red-700)] [--stat-card-tint:color-mix(in_oklab,var(--color-red-500)_10%,transparent)] [--stat-card-line:color-mix(in_oklab,var(--color-red-500)_25%,transparent)] dark:[--stat-card-tone:var(--color-red-400)] dark:[--stat-card-text:var(--color-red-300)]',
				amber:
					'[--stat-card-tone:var(--color-amber-600)] [--stat-card-text:var(--color-amber-700)] [--stat-card-tint:color-mix(in_oklab,var(--color-amber-500)_10%,transparent)] [--stat-card-line:color-mix(in_oklab,var(--color-amber-500)_25%,transparent)] dark:[--stat-card-tone:var(--color-amber-400)] dark:[--stat-card-text:var(--color-amber-300)]',
				violet:
					'[--stat-card-tone:var(--color-violet-600)] [--stat-card-text:var(--color-violet-700)] [--stat-card-tint:color-mix(in_oklab,var(--color-violet-500)_10%,transparent)] [--stat-card-line:color-mix(in_oklab,var(--color-violet-500)_25%,transparent)] dark:[--stat-card-tone:var(--color-violet-400)] dark:[--stat-card-text:var(--color-violet-300)]',
				emerald:
					'[--stat-card-tone:var(--color-emerald-600)] [--stat-card-text:var(--color-emerald-700)] [--stat-card-tint:color-mix(in_oklab,var(--color-emerald-500)_10%,transparent)] [--stat-card-line:color-mix(in_oklab,var(--color-emerald-500)_25%,transparent)] dark:[--stat-card-tone:var(--color-emerald-400)] dark:[--stat-card-text:var(--color-emerald-300)]',
				sky: '[--stat-card-tone:var(--color-sky-600)] [--stat-card-text:var(--color-sky-700)] [--stat-card-tint:color-mix(in_oklab,var(--color-sky-500)_10%,transparent)] [--stat-card-line:color-mix(in_oklab,var(--color-sky-500)_25%,transparent)] dark:[--stat-card-tone:var(--color-sky-400)] dark:[--stat-card-text:var(--color-sky-300)]'
			},
			interactive: {
				true: 'cursor-pointer transition-colors outline-none hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30'
			},
			active: { true: 'border-ring ring-1 ring-ring/40' }
		},
		defaultVariants: { tone: 'neutral' }
	});

	export type StatCardTone = NonNullable<VariantProps<typeof statCardVariants>['tone']>;

	export type StatCardProps = WithElementRef<HTMLAttributes<HTMLElement>> & {
		/** Colors the dot and the count. */
		tone?: StatCardTone;
		/** Marks a clickable card as pressed (`aria-pressed`). Leave unset for a plain action button. */
		active?: boolean;
	};
</script>

<script lang="ts">
	import { cn } from '#lib/utils.js';

	let {
		ref = $bindable(null),
		class: className,
		tone = 'neutral',
		active,
		onclick,
		children,
		...restProps
	}: StatCardProps = $props();

	// With onclick the card is a button, so it can act as a filter. That is also why every part
	// is a span: a button may not hold a div or a heading.
	const interactive = $derived(!!onclick);
</script>

<svelte:element
	this={interactive ? 'button' : 'div'}
	bind:this={ref}
	data-slot="stat-card"
	data-tone={tone}
	type={interactive ? 'button' : undefined}
	aria-pressed={interactive ? active : undefined}
	class={cn(statCardVariants({ tone, interactive, active: interactive && !!active }), className)}
	{onclick}
	{...restProps}
>
	{@render children?.()}
</svelte:element>
