<script lang="ts">
	import TreasuryWaterfallGrid from '$lib/registry/blocks/treasury-waterfall-grid/treasury-waterfall-grid.svelte';
	import { treasuryData } from '$lib/registry/blocks/treasury-waterfall-grid/treasury-waterfall-grid-data.js';
</script>

<!-- Three months at a time, starting at the third. The arrows slide the window. -->
<TreasuryWaterfallGrid data={treasuryData} windowSize={3} defaultMonthIndex={2} />
