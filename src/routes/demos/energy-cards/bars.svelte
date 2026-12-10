<script lang="ts">
	import ZapIcon from '@lucide/svelte/icons/zap';
	import EnergyCards from '$lib/registry/blocks/energy-cards/energy-cards.svelte';
	import type { EnergyCardsData } from '$lib/registry/blocks/energy-cards/types.js';

	// Bars with a level, a dashed line with a note, and a shaded band across x.
	const data: EnergyCardsData = {
		cards: [
			{
				id: 'week',
				title: 'Grid use',
				icon: ZapIcon,
				tone: 'sky',
				meta: 'This week · kWh',
				value: '41',
				unit: 'kWh',
				caption: 'Over the 8 kWh line on Friday and Saturday',
				chart: {
					label: 'Daily grid use this week, over 8 kWh on Friday and Saturday',
					x: {
						min: 0,
						max: 7,
						ticks: [
							{ value: 1, label: 'M' },
							{ value: 3, label: 'W' },
							{ value: 5, label: 'F' },
							{ value: 7, label: 'S' }
						]
					},
					y: { min: 0, max: 12, ticks: [{ value: 0, label: '0' }] },
					bars: [
						{ x: 1, y: 4, level: 'low' },
						{ x: 2, y: 5, level: 'low' },
						{ x: 3, y: 6, level: 'mid' },
						{ x: 4, y: 7, level: 'mid' },
						{ x: 5, y: 9, level: 'high', label: '9' },
						{ x: 6, y: 10, level: 'high', label: '10' },
						{ x: 7, y: 5, level: 'low' }
					],
					lines: [{ y: 8, label: '8', note: 'Limit' }],
					bands: [{ x: [4.5, 6.5], label: 'Peak' }]
				}
			}
		]
	};
</script>

<EnergyCards {data} class="sm:grid-cols-1 lg:grid-cols-1" />
