<script lang="ts">
	import TreasuryWaterfallGrid from '$lib/registry/blocks/treasury-waterfall-grid/treasury-waterfall-grid.svelte';
	import { treasuryData } from '$lib/registry/blocks/treasury-waterfall-grid/treasury-waterfall-grid-data.js';
	import type { TreasuryData } from '$lib/registry/blocks/treasury-waterfall-grid/types.js';

	// Keep two groups. A line may sit in several groups; its figures are not double counted
	// in the closing cash or the net burn.
	const data: TreasuryData = {
		...treasuryData,
		groups: treasuryData.groups.filter((g) => g.id === 'income' || g.id === 'expenses')
	};
</script>

<TreasuryWaterfallGrid {data} defaultMonthIndex={2} />
