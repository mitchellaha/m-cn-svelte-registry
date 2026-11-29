<script lang="ts">
	import EnergyCards from './energy-cards.svelte';
	import { energyCardsData } from './energy-cards-data.js';

	let opened = $state('');
</script>

<div class="flex flex-col gap-3">
	<EnergyCards data={energyCardsData} onOpen={(id) => (opened = id)} />
	<p class="min-h-4 text-xs text-muted-foreground" aria-live="polite">
		{opened ? `Opened ${opened}` : ''}
	</p>
</div>
