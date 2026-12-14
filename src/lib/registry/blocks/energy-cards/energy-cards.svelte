<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';
	import type { WithElementRef } from '#lib/utils.js';
	import type { EnergyCardsData } from './types.js';

	export type EnergyCardsProps = WithElementRef<
		Omit<HTMLAttributes<HTMLDivElement>, 'children'>
	> & {
		data: EnergyCardsData;
		/** Shows a chevron on each card and is called with the card's id. */
		onOpen?: (id: string) => void;
		class?: string;
	};
</script>

<script lang="ts">
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import { Button } from '#lib/components/ui/button/index.js';
	import { cn } from '#lib/utils.js';
	import { DeltaPill } from '$lib/registry/ui/delta-pill/index.js';
	import * as MetricCard from '$lib/registry/ui/metric-card/index.js';
	import TrendChart from './trend-chart.svelte';

	let {
		ref = $bindable(null),
		data,
		onOpen,
		class: className,
		...restProps
	}: EnergyCardsProps = $props();
</script>

<div
	bind:this={ref}
	data-slot="energy-cards"
	class={cn('grid gap-3 sm:grid-cols-2 lg:grid-cols-3', className)}
	{...restProps}
>
	{#each data.cards as card (card.id)}
		{@const { label, ...plot } = card.chart}
		<MetricCard.Root tone={card.tone}>
			<MetricCard.Header>
				<MetricCard.Title>
					{#if card.icon}<card.icon />{/if}
					{card.title}
				</MetricCard.Title>
				{#if onOpen}
					<MetricCard.Action>
						<Button
							variant="ghost"
							size="sm"
							class="-me-2 font-normal"
							aria-label="Open {card.title}"
							onclick={() => onOpen(card.id)}
						>
							{card.meta}
							<ChevronRightIcon data-icon="inline-end" />
						</Button>
					</MetricCard.Action>
				{:else if card.meta}
					<MetricCard.Action>{card.meta}</MetricCard.Action>
				{/if}
			</MetricCard.Header>
			<MetricCard.Content>
				<MetricCard.Value>
					{card.value}
					{#if card.unit}<MetricCard.Unit>{card.unit}</MetricCard.Unit>{/if}
					{#if card.delta}<DeltaPill {...card.delta} />{/if}
				</MetricCard.Value>
				{#if card.caption}<MetricCard.Description>{card.caption}</MetricCard.Description>{/if}
				<MetricCard.Chart>
					<TrendChart aspect={4} {...plot} aria-label={label} />
				</MetricCard.Chart>
			</MetricCard.Content>
		</MetricCard.Root>
	{/each}
</div>
