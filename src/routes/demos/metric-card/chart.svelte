<script lang="ts">
	import TrendingUpIcon from '@lucide/svelte/icons/trending-up';
	import { MetricCard } from '$lib/registry/ui/metric-card/index.js';

	const values = [4, 6, 5, 8, 7, 10, 9, 13];
	const points = values.map((y, x) => `${x * 20},${30 - y * 2}`).join(' ');
</script>

<MetricCard class="max-w-xs" title="Signups" icon={TrendingUpIcon} tone="violet" value="13">
	{#snippet chart()}
		<!-- The card sets the text colour from `tone`, so `currentColor` follows it. -->
		<svg
			viewBox="0 0 140 32"
			class="h-8 w-full"
			role="img"
			aria-label="Signups rising from 4 to 13"
		>
			<polyline {points} fill="none" stroke="currentColor" stroke-width="2" />
		</svg>
	{/snippet}
</MetricCard>
