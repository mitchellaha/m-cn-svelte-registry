<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';
	import type { WithElementRef } from '#lib/utils.js';
	import type { DeltaChange, DeltaFormat, DeltaFormatOptions } from './delta.js';

	/** The figures and how the change reads: everything about a pill but its element attributes. */
	export type DeltaPillOptions = {
		value: number | null;
		/** The comparison figure. Missing or not finite draws nothing; so does zero for a relative change (no honest ratio). */
		prior: number | null;
		/** `relative` (default) reads as a % of the prior; `absolute` as the gap itself, in `format` and `unit`. A percent always reads in points. */
		change?: DeltaChange;
		/** Follows an absolute change, such as `kW`. */
		unit?: string;
		/** [current, prior] window labels. Set = a hover with both figures and the change. */
		windows?: [string, string];
		/** How the figures are formatted, in the hover and in an absolute change. A percent's change reads in points (-1.7 pts). */
		format?: DeltaFormat;
		formatOptions?: DeltaFormatOptions;
		/** Flips the colour: a fall is good. */
		lowerIsBetter?: boolean;
	};

	export type DeltaPillProps = WithElementRef<
		Omit<HTMLAttributes<HTMLSpanElement>, 'children'>,
		HTMLSpanElement
	> &
		DeltaPillOptions;
</script>

<script lang="ts">
	import { mergeProps } from 'bits-ui';
	import MinusIcon from '@lucide/svelte/icons/minus';
	import TrendingDownIcon from '@lucide/svelte/icons/trending-down';
	import TrendingUpIcon from '@lucide/svelte/icons/trending-up';
	import * as Tooltip from '#lib/components/ui/tooltip/index.js';
	import { cn } from '#lib/utils.js';
	import { formatValue, pillOf } from './delta.js';

	let {
		ref = $bindable(null),
		class: className,
		value,
		prior,
		windows,
		change = 'relative',
		unit,
		format = 'number',
		formatOptions,
		lowerIsBetter = false,
		...restProps
	}: DeltaPillProps = $props();

	const pill = $derived(
		pillOf(value, prior, format, lowerIsBetter, { change, unit, formatOptions })
	);
	const pillClass = $derived(
		cn(
			'inline-flex items-center gap-1 text-xs font-normal tabular-nums',
			windows &&
				'cursor-help rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
			pill?.tone === 'flat'
				? 'text-muted-foreground'
				: pill?.tone === 'good'
					? 'text-emerald-700 dark:text-emerald-300'
					: 'text-destructive',
			className
		)
	);
</script>

{#snippet body()}
	{#if pill?.dir === 'flat'}
		<MinusIcon class="size-3" />
	{:else if pill?.dir === 'up'}
		<TrendingUpIcon class="size-3" />
	{:else}
		<TrendingDownIcon class="size-3" />
	{/if}
	{pill?.text}
{/snippet}

{#if pill}
	{#if !windows}
		<span
			bind:this={ref}
			data-slot="delta-pill"
			data-tone={pill.tone}
			class={pillClass}
			{...restProps}
		>
			{@render body()}
		</span>
	{:else}
		<!-- Its own provider, so the pill works with or without one above it. -->
		<Tooltip.Provider>
			<Tooltip.Root>
				<Tooltip.Trigger>
					{#snippet child({ props })}
						<!-- A span, not a button: the pill is read as text. Focusable so a keyboard
						     reader can open the windows too. -->
						<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
						<span
							bind:this={ref}
							{...mergeProps(restProps, props)}
							data-slot="delta-pill"
							data-tone={pill.tone}
							tabindex="0"
							class={pillClass}
						>
							{@render body()}
						</span>
					{/snippet}
				</Tooltip.Trigger>
				<Tooltip.Content class="text-xs tabular-nums">
					<span class="grid grid-cols-[auto_auto] gap-x-4 gap-y-0.5">
						<span class="opacity-70">{windows[0]}</span>
						<span class="text-right">{formatValue(format, value, formatOptions)}</span>
						<span class="opacity-70">{windows[1]}</span>
						<span class="text-right">{formatValue(format, prior, formatOptions)}</span>
						<span class="opacity-70">Change</span>
						<span class="text-right">
							{#if !pill.alt}
								{pill.text}
							{:else if change === 'relative'}
								{pill.alt} ({pill.text})
							{:else}
								{pill.text} ({pill.alt})
							{/if}
						</span>
					</span>
				</Tooltip.Content>
			</Tooltip.Root>
		</Tooltip.Provider>
	{/if}
{/if}
