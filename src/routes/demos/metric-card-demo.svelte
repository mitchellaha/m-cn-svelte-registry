<script lang="ts">
	import GaugeIcon from '@lucide/svelte/icons/gauge';
	import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert';
	import UsersIcon from '@lucide/svelte/icons/users';
	import { MetricCard } from '$lib/registry/ui/metric-card/index.js';
	import TrendChart from '$lib/registry/blocks/energy-cards/trend-chart.svelte';

	const series = (values: number[]) => values.map((y, x) => ({ x, y }));
	const latency = series([180, 172, 190, 160, 150, 142, 138, 145, 131, 124]);
	const errors = series([0.4, 0.5, 0.4, 0.6, 0.5, 0.7, 0.9, 0.8, 1.1, 1.3]);
	const users = series([310, 325, 318, 340, 352, 349, 361, 370, 368, 382]);
</script>

<div class="grid gap-3 p-4 sm:grid-cols-3">
	<MetricCard
		title="API latency"
		icon={GaugeIcon}
		tone="sky"
		meta="10 days"
		value="124"
		unit="ms p95"
		delta={{ value: 124, prior: 180, lowerIsBetter: true, windows: ['Today', '10 days ago'] }}
		caption="Lowest since the cache change"
	>
		{#snippet chart()}
			<TrendChart
				aspect={4}
				aria-label="p95 latency over ten days, falling from 180 to 124 ms"
				x={{ min: 0, max: 9 }}
				y={{ min: 100, max: 200, ticks: [200, 100].map((v) => ({ value: v, label: String(v) })) }}
				series={[{ points: latency, curve: 'smooth', area: true }]}
				marks={[{ x: 9, y: 124, kind: 'now' }]}
			/>
		{/snippet}
	</MetricCard>
	<MetricCard
		title="Error rate"
		icon={TriangleAlertIcon}
		tone="orange"
		meta="10 days"
		value="1.3"
		unit="%"
		delta={{ value: 0.013, prior: 0.004, format: 'percent', lowerIsBetter: true }}
		caption="Above the 1% budget for two days"
	>
		{#snippet chart()}
			<TrendChart
				aspect={4}
				aria-label="Error rate over ten days, rising from 0.4 to 1.3 percent"
				x={{ min: 0, max: 9 }}
				y={{ min: 0, max: 2, ticks: [2, 0].map((v) => ({ value: v, label: String(v) })) }}
				series={[{ points: errors, curve: 'smooth', area: true }]}
				lines={[{ y: 1, label: '1' }]}
				marks={[{ x: 9, y: 1.3, kind: 'now' }]}
			/>
		{/snippet}
	</MetricCard>
	<MetricCard
		title="Active users"
		icon={UsersIcon}
		tone="emerald"
		meta="10 days"
		value="382"
		delta={{ value: 382, prior: 310, change: 'absolute' }}
		caption="Highest this quarter"
	>
		{#snippet chart()}
			<TrendChart
				aspect={4}
				aria-label="Active users over ten days, rising from 310 to 382"
				x={{ min: 0, max: 9 }}
				y={{ min: 300, max: 400, ticks: [400, 300].map((v) => ({ value: v, label: String(v) })) }}
				series={[{ points: users, curve: 'smooth', area: true }]}
				marks={[{ x: 9, y: 382, kind: 'now' }]}
			/>
		{/snippet}
	</MetricCard>
</div>
