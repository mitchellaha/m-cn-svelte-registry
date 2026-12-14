<!-- A row per line. With no options set, every line is listed. -->
<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';
	import type { WithElementRef } from '#lib/utils.js';

	export type MetricCardBreakdownListProps = WithElementRef<
		Omit<HTMLAttributes<HTMLDivElement>, 'children'>
	> & {
		/** Adds each line's % of the total, and a dot in its shade of the bar. */
		share?: boolean;
		/** Lists this many lines and folds the rest under their subtotal. One line left over is listed, not folded. */
		limit?: number;
		/** Makes each line a button that sets the breakdown's `selected`. Pressing it again clears it. */
		selectable?: boolean;
	};
</script>

<script lang="ts">
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import { cn } from '#lib/utils.js';
	import * as Meter from '$lib/registry/ui/meter/index.js';
	import { type MetricCardLine, totalOf, useBreakdown } from './breakdown.svelte.js';

	let {
		ref = $bindable(null),
		class: className,
		share = false,
		limit,
		selectable = false,
		...restProps
	}: MetricCardBreakdownListProps = $props();

	const id = $props.id();
	const breakdown = useBreakdown();
	let open = $state(false);

	const lines = $derived(breakdown.lines);
	// A fold row is as tall as a line, so folding a single line would save nothing.
	const top = $derived(limit != null && lines.length > limit + 1 ? limit : lines.length);
	const rest = $derived(lines.slice(top));
	// A selected line is never hidden: it holds the fold open, and folding clears it.
	const held = $derived(selectable && rest.some((l) => l.label === breakdown.selected));
	const expanded = $derived(open || held);

	function toggleFold() {
		// Set first: clearing the selection changes `expanded`.
		open = !expanded;
		if (held) breakdown.toggle(null);
	}

	// One width for every figure, so the % column lines up across the listed and folded lines.
	const width = $derived(`${Math.max(0, ...lines.map((l) => breakdown.format(l.value).length))}ch`);

	const ROW = $derived(
		cn(
			'relative flex w-full items-baseline gap-2 text-left transition-colors',
			selectable ? 'px-(--metric-card-spacing) py-2' : 'rounded-md px-2 py-1'
		)
	);
	const BUTTON =
		'cursor-pointer outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset';
	const EASE = 'ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none';
</script>

{#snippet cells(line: MetricCardLine)}
	{#if share}
		<Meter.Swatch
			step={breakdown.step(line)}
			class="mt-1.5 size-2 self-start rounded-full [--meter-tone:var(--metric-card-tone)]"
		/>
	{/if}
	<span class="min-w-0 flex-1 wrap-break-word">{line.label}</span>
	{#if share}
		<span class="shrink-0 text-xs text-muted-foreground tabular-nums">{breakdown.share(line)}</span>
	{/if}
	<span class="shrink-0 text-right font-medium tabular-nums" style:min-width={width}>
		{breakdown.format(line.value)}
	</span>
{/snippet}

{#snippet rows(part: MetricCardLine[])}
	{#each part as line (line.label)}
		{@const active = breakdown.selected === line.label}
		<li {...breakdown.row(line)}>
			{#if selectable}
				<button
					type="button"
					aria-pressed={active}
					onclick={() => breakdown.toggle(line)}
					class={cn(
						ROW,
						BUTTON,
						breakdown.hovered === line.label && 'bg-muted/50',
						active && 'bg-muted hover:bg-muted'
					)}
				>
					{#if active}
						<span class="absolute inset-y-0 left-0 w-0.5 bg-(--metric-card-tone)" aria-hidden="true"
						></span>
					{/if}
					{@render cells(line)}
				</button>
			{:else}
				<!-- Without shares, a row lights up only from another part: alone, it is plain text. -->
				<div
					class={cn(
						ROW,
						breakdown.lit === line.label && (share ? 'bg-muted' : 'not-hover:bg-muted')
					)}
				>
					{@render cells(line)}
				</div>
			{/if}
		</li>
	{/each}
{/snippet}

<!-- Selectable lines run to the card's edges; the rest keep its padding, under a rule when first. -->
<div
	bind:this={ref}
	data-slot="metric-card-breakdown-list"
	data-flush={selectable ? '' : undefined}
	class={cn(
		selectable ? 'border-t' : 'mx-(--metric-card-spacing) first:border-t first:pt-2',
		className
	)}
	{...restProps}
>
	<div class={cn(!selectable && '-mx-2')}>
		<ul class={cn(selectable && 'divide-y')}>{@render rows(lines.slice(0, top))}</ul>
		{#if rest.length}
			<!-- Animates grid-template-rows: the only way to open to auto height with CSS alone. -->
			<div
				id="{id}-rest"
				inert={!expanded}
				class={cn(
					'grid transition-[grid-template-rows,opacity] duration-200',
					EASE,
					expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
				)}
			>
				<ul class={cn('min-h-0 overflow-hidden', selectable && 'divide-y *:first:border-t')}>
					{@render rows(rest)}
				</ul>
			</div>
			<button
				type="button"
				aria-expanded={expanded}
				aria-controls="{id}-rest"
				onclick={toggleFold}
				class={cn(ROW, BUTTON, 'font-medium', selectable && 'border-t')}
			>
				<span class="flex items-center gap-1.5">
					{expanded ? 'Show less' : `${rest.length} more`}
					<ChevronDownIcon
						class={cn(
							'size-3.5 text-muted-foreground transition-transform duration-200',
							EASE,
							expanded && 'rotate-180'
						)}
					/>
				</span>
				{#if !expanded}
					<span class="ml-auto tabular-nums">{breakdown.format(totalOf(rest))}</span>
				{/if}
			</button>
		{/if}
	</div>
</div>
