<script lang="ts">
	import * as StatCard from '$lib/registry/ui/stat-card/index.js';

	const cards = [
		{ title: 'Draft', value: '$2,300' },
		{ title: 'Open', tone: 'sky', count: '12 orders', value: '$18,420', note: 'Due this week' },
		{ title: 'Late', tone: 'red', count: '3 orders', value: '$4,910', note: 'Over 30 days' },
		{ title: 'Review', tone: 'amber', count: '2 orders', value: '$1,120' },
		{ title: 'On hold', tone: 'violet', count: '1 order', value: '$640' },
		{ title: 'Shipped', tone: 'emerald', count: '41 orders', value: '$62,075', note: 'This month' }
	] satisfies {
		title: string;
		tone?: StatCard.Tone;
		count?: string;
		value: string;
		note?: string;
	}[];
</script>

<div class="grid gap-3 sm:grid-cols-3">
	{#each cards as card (card.title)}
		<StatCard.Root tone={card.tone}>
			<StatCard.Header>
				<StatCard.Title>{card.title}</StatCard.Title>
				{#if card.count}<StatCard.Count>{card.count}</StatCard.Count>{/if}
			</StatCard.Header>
			<StatCard.Value>{card.value}</StatCard.Value>
			{#if card.note}<StatCard.Description>{card.note}</StatCard.Description>{/if}
		</StatCard.Root>
	{/each}
</div>
