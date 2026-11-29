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

<div data-slot="energy-cards" class={cn('grid gap-3 sm:grid-cols-2 lg:grid-cols-3', className)}>
	{#each data.cards as { id, chart: { label, ...plot }, ...card } (id)}
		<MetricCard {...card} onOpen={onOpen ? () => onOpen(id) : undefined}>
			{#snippet chart()}
				<TrendChart aspect={4} {...plot} aria-label={label} />
			{/snippet}
		</MetricCard>
	{/each}
</div>
