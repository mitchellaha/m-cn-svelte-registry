<script lang="ts">
	import EnergyCards from '$lib/registry/blocks/energy-cards/energy-cards.svelte';
	import { energyCardsData } from '$lib/registry/blocks/energy-cards/energy-cards-data.js';

	const data = {
		cards: energyCardsData.cards.filter((c) => ['solar', 'grid', 'battery'].includes(c.id))
	};

	let opened = $state('');
</script>

<div class="flex flex-col gap-2">
	<EnergyCards {data} onOpen={(id) => (opened = id)} />
	<p class="min-h-4 text-xs text-muted-foreground" aria-live="polite">
		{opened ? `Opened: ${opened}` : 'Press a card header.'}
	</p>
</div>
