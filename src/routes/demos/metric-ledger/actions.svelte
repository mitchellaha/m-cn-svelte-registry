<script lang="ts">
	import MenuIcon from '@lucide/svelte/icons/menu';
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
					{ id: 'hires', label: 'Hires', cells: { east: { value: 41 }, west: { value: 12 } } },
					{ id: 'exits', label: 'Exits', cells: { east: { value: 15 }, west: { value: 19 } } }
				]
			}
		]
	};

	let last = $state('');
</script>

<div class="flex flex-col gap-2">
	<MetricLedger title="Movement" {data}>
		{#snippet actions(metric)}
			<Button
				variant="ghost"
				size="icon-sm"
				aria-label="{metric.label} actions"
				onclick={() => (last = metric.label)}
			>
				<MenuIcon />
			</Button>
		{/snippet}
	</MetricLedger>
	<p class="min-h-4 text-xs text-muted-foreground">{last ? `Pressed: ${last}` : ''}</p>
</div>
