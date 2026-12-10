<script lang="ts">
	import MetricLedger from '$lib/registry/blocks/metric-ledger/metric-ledger.svelte';
	import type { MetricLedgerData } from '$lib/registry/blocks/metric-ledger/types.js';

	// `prior` adds a change pill, `trend` a sparkline. `lowerIsBetter` flips the pill colour.
	const data: MetricLedgerData = {
		columns: [
			{ id: 'east', label: 'East' },
			{ id: 'west', label: 'West' }
		],
		windows: ['Oct 2026', 'Sep 2026'],
		sections: [
			{
				metrics: [
					{
						id: 'headcount',
						label: 'Headcount',
						cells: {
							east: { value: 214, prior: 209, trend: [188, 190, 195, 199, 203, 207, 209, 214] },
							west: { value: 97, prior: 99, trend: [104, 103, 103, 101, 100, 98, 99, 97] }
						}
					},
					{
						id: 'turnover',
						label: 'Turnover',
						format: 'percent',
						lowerIsBetter: true,
						cells: {
							east: { value: 0.074, prior: 0.091 },
							west: { value: 0.188, prior: 0.162 }
						}
					}
				]
			}
		]
	};
</script>

<MetricLedger title="People" {data} />
