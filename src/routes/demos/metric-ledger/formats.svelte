<script lang="ts">
	import MetricLedger from '$lib/registry/blocks/metric-ledger/metric-ledger.svelte';
	import type { MetricLedgerData } from '$lib/registry/blocks/metric-ledger/types.js';

	// `format` sets how `value` reads. A column with no cell reads as a dash, never zero.
	const data: MetricLedgerData = {
		columns: [
			{ id: 'east', label: 'East' },
			{ id: 'west', label: 'West' }
		],
		sections: [
			{
				metrics: [
					{
						id: 'orders',
						label: 'Orders',
						cells: { east: { value: 1240 }, west: { value: 980 } }
					},
					{
						id: 'revenue',
						label: 'Revenue',
						format: 'currency',
						formatOptions: { compact: true, decimals: 1 },
						cells: { east: { value: 2_480_000 }, west: { value: 1_910_000 } }
					},
					{
						id: 'margin',
						label: 'Margin',
						format: 'percent',
						cells: { east: { value: 0.342 }, west: { value: 0.287 } }
					},
					{
						id: 'returns',
						label: 'Returns',
						cells: { east: { value: 37, note: 'last 30 days' } }
					}
				]
			}
		]
	};
</script>

<MetricLedger title="Sales" {data} />
