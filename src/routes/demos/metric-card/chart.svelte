<script lang="ts">
	import TrendingUpIcon from '@lucide/svelte/icons/trending-up';
	import * as MetricCard from '$lib/registry/ui/metric-card/index.js';

	const values = [4, 6, 5, 8, 7, 10, 9, 13];
	const points = values.map((y, x) => `${x * 20},${30 - y * 2}`).join(' ');
</script>

<MetricCard.Root tone="violet" class="max-w-xs">
	<MetricCard.Header>
		<MetricCard.Title><TrendingUpIcon /> Signups</MetricCard.Title>
	</MetricCard.Header>
	<MetricCard.Content>
		<MetricCard.Value>13</MetricCard.Value>
		<MetricCard.Chart>
			<svg
				viewBox="0 0 140 32"
				class="h-8 w-full"
				role="img"
				aria-label="Signups rising from 4 to 13"
			>
				<polyline {points} fill="none" stroke="currentColor" stroke-width="2" />
			</svg>
		</MetricCard.Chart>
	</MetricCard.Content>
</MetricCard.Root>
