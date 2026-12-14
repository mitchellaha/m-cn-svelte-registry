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
		<MetricCard.Description>$1,084,000 at this point last year</MetricCard.Description>
	</MetricCard.Content>
	<MetricCard.Breakdown {lines} format="currency">
		<MetricCard.BreakdownBar />
		<MetricCard.BreakdownList share />
	</MetricCard.Breakdown>
</MetricCard.Root>
