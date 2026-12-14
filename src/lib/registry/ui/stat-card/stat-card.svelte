<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';
	import { type VariantProps, tv } from 'tailwind-variants';
	import type { WithElementRef } from '#lib/utils.js';

	export const statCardVariants = tv({
		slots: {
			base: 'flex min-w-0 flex-col gap-1 rounded-lg border bg-card p-4 text-left text-card-foreground',
			dot: 'size-2 shrink-0 rounded-full',
			count:
				'ml-auto shrink-0 rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums ring-1 ring-inset'
		},
		variants: {
			tone: {
				neutral: {
					dot: 'bg-muted-foreground',
					count: 'bg-muted text-muted-foreground ring-border'
				},
				red: {
					dot: 'bg-red-600 dark:bg-red-400',
					count: 'bg-red-500/10 text-red-700 ring-red-500/25 dark:text-red-300'
				},
				amber: {
					dot: 'bg-amber-600 dark:bg-amber-400',
					count: 'bg-amber-500/10 text-amber-700 ring-amber-500/25 dark:text-amber-300'
				},
				violet: {
					dot: 'bg-violet-600 dark:bg-violet-400',
					count: 'bg-violet-500/10 text-violet-700 ring-violet-500/25 dark:text-violet-300'
				},
				emerald: {
					dot: 'bg-emerald-600 dark:bg-emerald-400',
					count: 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/25 dark:text-emerald-300'
				},
				sky: {
					dot: 'bg-sky-600 dark:bg-sky-400',
					count: 'bg-sky-500/10 text-sky-700 ring-sky-500/25 dark:text-sky-300'
				}
			},
			interactive: {
				true: {
					base: 'cursor-pointer transition-colors outline-none hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30'
				}
			},
			active: { true: { base: 'border-ring ring-1 ring-ring/40' } }
		},
		defaultVariants: { tone: 'neutral' }
	});

	export type StatCardTone = NonNullable<VariantProps<typeof statCardVariants>['tone']>;

	export type StatCardProps = WithElementRef<HTMLAttributes<HTMLElement>> & {
		/** Name of the figure, beside the dot. */
		label: string;
		/** The figure, already formatted. */
		value: string;
		/** A line under the figure. */
		caption?: string;
		/** A tinted tag at the top right, such as "6 invoices". */
		count?: string;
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
		label,
		value,
		caption,
		count,
		tone = 'neutral',
		active,
		onclick,
		...restProps
	}: StatCardProps = $props();

	// With onclick the card is a button, so it can act as a filter.
	const interactive = $derived(!!onclick);
	const styles = $derived(statCardVariants({ tone, interactive, active: interactive && !!active }));
</script>

<svelte:element
	this={interactive ? 'button' : 'div'}
	bind:this={ref}
	data-slot="stat-card"
	data-tone={tone}
	type={interactive ? 'button' : undefined}
	aria-pressed={interactive ? active : undefined}
	class={cn(styles.base(), className)}
	{onclick}
	{...restProps}
>
	<span class="flex items-center gap-2">
		<span class={styles.dot()} aria-hidden="true"></span>
		<span class="truncate text-sm font-medium">{label}</span>
		{#if count}<span class={styles.count()}>{count}</span>{/if}
	</span>
	<span class="text-2xl font-semibold tracking-tight tabular-nums">{value}</span>
	{#if caption}<span class="truncate text-sm text-muted-foreground">{caption}</span>{/if}
</svelte:element>
