<script lang="ts">
	import MetricLedger from '$lib/registry/blocks/metric-ledger/metric-ledger.svelte';
	import type { MetricLedgerData } from '$lib/registry/blocks/metric-ledger/types.js';

	// A section with a `title` gets a band row. `info` is a hover note on the label.
	const data: MetricLedgerData = {
		columns: [
			{ id: 'east', label: 'East' },
			{ id: 'west', label: 'West' }
		],
		sections: [
			{
				title: 'Staffing',
				metrics: [
					{
						id: 'headcount',
						label: 'Headcount',
						info: 'Active employees at the latest month end.',
						cells: {
							east: { value: 214, note: 'as of Oct' },
							west: { value: 97, note: 'as of Oct' }
						}
					}
				]
			},
			{
				title: 'Movement',
				metrics: [
					{
						id: 'hires',
						label: 'Hires',
						cells: { east: { value: 41 }, west: { value: 12 } }
					},
					{
						id: 'exits',
						label: 'Exits',
						info: 'Voluntary and involuntary.',
						cells: { east: { value: 15 }, west: { value: 19 } }
					}
				]
			}
		]
	};
</script>

<MetricLedger title="Workforce" {data} />
