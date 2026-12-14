<script lang="ts">
	import CircleDollarSignIcon from '@lucide/svelte/icons/circle-dollar-sign';
	import { DeltaPill } from '$lib/registry/ui/delta-pill/index.js';
	import * as MetricCard from '$lib/registry/ui/metric-card/index.js';

	const lines = [
		{ label: 'Traffic Control', value: 612_400 },
		{ label: 'Equipment Rental', value: 284_900 },
		{ label: 'Pavement Marking', value: 148_300 },
		{ label: 'Sign Shop', value: 96_750 },
		{ label: 'Other', value: 21_650 }
	];
	const months = [62, 71, 84, 90, 98, 104, 110, 118, 112, 121, 108, 86];
	const points = months.map((y, x) => `${x * 20},${62 - y / 2}`).join(' ');
</script>

<MetricCard.Root tone="sky" class="max-w-sm">
	<MetricCard.Header>
		<MetricCard.Title><CircleDollarSignIcon /> Earned Revenue</MetricCard.Title>
		<MetricCard.Action>YTD</MetricCard.Action>
	</MetricCard.Header>
	<MetricCard.Content>
		<MetricCard.Value>
			$1,164,000
			<DeltaPill value={1_164_000} prior={1_084_000} />
		</MetricCard.Value>
		<MetricCard.Chart>
			<svg
				viewBox="0 0 220 34"
				class="w-full"
				role="img"
				aria-label="Revenue by month, highest in October"
			>
				<polyline {points} fill="none" stroke="currentColor" stroke-width="2" />
			</svg>
		</MetricCard.Chart>
	</MetricCard.Content>
	<MetricCard.Breakdown {lines} format="currency">
		<MetricCard.BreakdownList limit={2} />
	</MetricCard.Breakdown>
</MetricCard.Root>
