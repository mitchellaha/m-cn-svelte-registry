<script lang="ts">
	import GaugeIcon from '@lucide/svelte/icons/gauge';
	import { MetricCard } from '$lib/registry/ui/metric-card/index.js';
	import TrendChart from '$lib/registry/blocks/energy-cards/trend-chart.svelte';

	const latency = [180, 172, 190, 160, 150, 142, 138, 145, 131, 124].map((y, x) => ({ x, y }));
</script>

<MetricCard
	title="API latency"
	icon={GaugeIcon}
	tone="sky"
	meta="10 days · ms"
	value="124"
	unit="ms p95"
	delta={{ text: '31%', direction: 'down', tone: 'good' }}
	caption="Lowest since the cache change"
>
	{#snippet chart()}
		<TrendChart
			aria-label="p95 latency over ten days, falling from 180 to 124 ms"
			x={{ min: 0, max: 9 }}
			y={{ min: 100, max: 200, ticks: [200, 100].map((v) => ({ value: v, label: String(v) })) }}
			series={[{ points: latency, curve: 'smooth', area: true }]}
			marks={[{ x: 9, y: 124, kind: 'now' }]}
		/>
	{/snippet}
</MetricCard>
