<script lang="ts">
	import { MetricCard } from '$lib/registry/ui/metric-card/index.js';
</script>

<div class="grid gap-3 sm:grid-cols-3">
	<MetricCard
		title="Revenue"
		value="$48.2k"
		delta={{ value: 48.2, prior: 41.5, windows: ['This month', 'Last month'] }}
	/>
	<MetricCard
		title="p95 latency"
		value="124"
		unit="ms"
		delta={{ value: 124, prior: 180, lowerIsBetter: true }}
	/>
	<MetricCard
		title="Active users"
		value="382"
		delta={{ value: 382, prior: 310, change: 'absolute' }}
	/>
</div>
