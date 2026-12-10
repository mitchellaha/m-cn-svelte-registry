<script lang="ts">
	import GaugeIcon from '@lucide/svelte/icons/gauge';
	import { MetricCard } from '$lib/registry/ui/metric-card/index.js';

	let opened = $state(0);
</script>

<div class="flex flex-col gap-2">
	<MetricCard
		class="max-w-xs"
		title="API latency"
		icon={GaugeIcon}
		tone="sky"
		meta="10 days"
		onOpen={() => opened++}
		value="124"
		unit="ms p95"
	/>
	<p class="text-xs text-muted-foreground">Opened {opened} times.</p>
</div>
