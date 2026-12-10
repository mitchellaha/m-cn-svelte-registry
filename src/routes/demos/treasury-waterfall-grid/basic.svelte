<script lang="ts">
	import TreasuryWaterfallGrid from '$lib/registry/blocks/treasury-waterfall-grid/treasury-waterfall-grid.svelte';
	import { treasuryData } from '$lib/registry/blocks/treasury-waterfall-grid/treasury-waterfall-grid-data.js';
</script>

<TreasuryWaterfallGrid data={treasuryData} />
