<script lang="ts" module>
	import type { EnergyCardsData } from './types.js';

	export type EnergyCardsProps = {
		data: EnergyCardsData;
		/** Shows a chevron on each card and is called with the card's id. */
		onOpen?: (id: string) => void;
		class?: string;
	};
</script>

<script lang="ts">
	import { cn } from '#lib/utils.js';
	import { MetricCard } from '$lib/registry/ui/metric-card/index.js';
	import TrendChart from './trend-chart.svelte';

	let { data, onOpen, class: className }: EnergyCardsProps = $props();
</script>

<div data-slot="energy-cards" class={cn('grid gap-4 2xl:grid-cols-2', className)}>
	{#each data.cards as card (card.id)}
		{@const { label, ...plot } = card.chart}
		<MetricCard
			title={card.title}
			icon={card.icon}
			tone={card.tone}
			meta={card.meta}
			value={card.value}
			unit={card.unit}
			delta={card.delta}
			caption={card.caption}
			onOpen={onOpen ? () => onOpen(card.id) : undefined}
		>
			{#snippet chart()}
				<TrendChart {...plot} aria-label={label} />
			{/snippet}
		</MetricCard>
	{/each}
</div>
