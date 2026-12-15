<script lang="ts">
	import CircleDollarSignIcon from '@lucide/svelte/icons/circle-dollar-sign';
	import * as Table from '#lib/components/ui/table/index.js';
	import { DeltaPill } from '$lib/registry/ui/delta-pill/index.js';
	import * as MetricCard from '$lib/registry/ui/metric-card/index.js';

	const lines = [
		{ label: 'Traffic Control', value: 612_400, prior: 548_200 },
		{ label: 'Equipment Rental', value: 284_900, prior: 301_500 },
		{ label: 'Pavement Marking', value: 148_300, prior: 121_000 },
		{ label: 'Sign Shop', value: 96_750, prior: 88_400 },
		{ label: 'Other', value: 21_650, prior: 24_900 }
	];
</script>

<MetricCard.Root tone="sky" class="@container max-w-md">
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
		{#snippet children(breakdown)}
			<MetricCard.BreakdownBar />
			<Table.Root>
				<Table.Header>
					<Table.Row>
						<Table.Head>Line</Table.Head>
						<Table.Head>Change</Table.Head>
						<Table.Head class="hidden text-right @sm:table-cell">Share</Table.Head>
						<Table.Head class="text-right">Amount</Table.Head>
					</Table.Row>
				</Table.Header>
				<Table.Body>
					{#each lines as line (line.label)}
						<Table.Row {...breakdown.row(line)}>
							<Table.Cell class="font-medium">{line.label}</Table.Cell>
							<Table.Cell><DeltaPill value={line.value} prior={line.prior} /></Table.Cell>
							<Table.Cell class="hidden text-right tabular-nums @sm:table-cell">
								{breakdown.share(line)}
							</Table.Cell>
							<Table.Cell class="text-right tabular-nums">
								{breakdown.format(line.value)}
							</Table.Cell>
						</Table.Row>
					{/each}
				</Table.Body>
			</Table.Root>
		{/snippet}
	</MetricCard.Breakdown>
</MetricCard.Root>
