<script lang="ts">
	import { DeltaPill } from '$lib/registry/ui/delta-pill/index.js';
	import * as MetricCard from '$lib/registry/ui/metric-card/index.js';
</script>

<div class="@container">
	<div class="grid gap-3 @xl:grid-cols-3">
		<MetricCard.Root>
			<MetricCard.Header>
				<MetricCard.Title>Revenue</MetricCard.Title>
			</MetricCard.Header>
			<MetricCard.Content>
				<MetricCard.Value>
					$48.2k
					<DeltaPill value={48.2} prior={41.5} windows={['This month', 'Last month']} />
				</MetricCard.Value>
			</MetricCard.Content>
		</MetricCard.Root>
		<MetricCard.Root>
			<MetricCard.Header>
				<MetricCard.Title>p95 latency</MetricCard.Title>
			</MetricCard.Header>
			<MetricCard.Content>
				<MetricCard.Value>
					124
					<MetricCard.Unit>ms</MetricCard.Unit>
					<DeltaPill value={124} prior={180} lowerIsBetter />
				</MetricCard.Value>
			</MetricCard.Content>
		</MetricCard.Root>
		<MetricCard.Root>
			<MetricCard.Header>
				<MetricCard.Title>Active users</MetricCard.Title>
			</MetricCard.Header>
			<MetricCard.Content>
				<MetricCard.Value>
					382
					<DeltaPill value={382} prior={310} change="absolute" />
				</MetricCard.Value>
			</MetricCard.Content>
		</MetricCard.Root>
	</div>
</div>
