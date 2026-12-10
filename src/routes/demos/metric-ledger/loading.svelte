<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import MetricLedger from '$lib/registry/blocks/metric-ledger/metric-ledger.svelte';
	import type { MetricLedgerData } from '$lib/registry/blocks/metric-ledger/types.js';

	const data: MetricLedgerData = {
		columns: [
			{ id: 'east', label: 'East' },
			{ id: 'west', label: 'West' }
		],
		sections: [
			{
				metrics: [
					{
						id: 'headcount',
						label: 'Headcount',
						cells: {
							east: { value: 214, prior: 209, trend: [188, 195, 203, 209, 214] },
							west: { value: 97, prior: 99, trend: [104, 103, 100, 99, 97] }
						}
					}
				]
			}
		]
	};

	let loading = $state(true);
</script>

<div class="flex flex-col gap-2">
	<MetricLedger title="People" {data} {loading} />
	<div>
		<Button variant="outline" size="sm" onclick={() => (loading = !loading)}>
			{loading ? 'Show figures' : 'Load again'}
		</Button>
	</div>
</div>
