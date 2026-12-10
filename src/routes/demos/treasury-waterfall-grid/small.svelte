<script lang="ts">
	import TreasuryWaterfallGrid from '$lib/registry/blocks/treasury-waterfall-grid/treasury-waterfall-grid.svelte';
	import type { TreasuryData } from '$lib/registry/blocks/treasury-waterfall-grid/types.js';

	// Your own data: one opening line, one movement line, and authored lines with a plan
	// and an actual figure for each month. Outflows are negative.
	const data: TreasuryData = {
		months: ['Jan 2026', 'Feb 2026', 'Mar 2026'],
		lines: [
			{
				kind: 'opening',
				id: 'opening',
				name: 'Opening Cash',
				icon: 'opening',
				actualSeed: 100_000,
				plan: [100_000, 105_000, 98_000]
			},
			{ kind: 'movement', id: 'movement', name: 'Operating Movement', icon: 'movement' },
			{
				kind: 'authored',
				id: 'sales',
				name: 'Sales',
				icon: 'income',
				flow: 'operating',
				plan: [40_000, 42_000, 45_000],
				actual: [38_000, 44_000, 41_000]
			},
			{
				kind: 'authored',
				id: 'costs',
				name: 'Costs',
				icon: 'expenses',
				flow: 'operating',
				plan: [-35_000, -50_000, -40_000],
				actual: [-33_000, -55_000, -38_000]
			}
		],
		groups: [
			{ id: 'cash', name: 'Cash', icon: 'wallet', lines: ['opening', 'movement'] },
			{ id: 'burn', name: 'Burn', icon: 'burn', lines: ['sales', 'costs'] }
		]
	};
</script>

<TreasuryWaterfallGrid {data} windowSize={3} />
