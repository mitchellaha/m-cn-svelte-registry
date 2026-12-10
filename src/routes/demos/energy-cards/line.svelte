<script lang="ts">
	import SunIcon from '@lucide/svelte/icons/sun';
	import EnergyCards from '$lib/registry/blocks/energy-cards/energy-cards.svelte';
	import type { EnergyCardsData } from '$lib/registry/blocks/energy-cards/types.js';

	// One series, drawn up to `now`; the rest is dotted. Marks add a dot at a point.
	const points = [0, 0.4, 1.2, 2.1, 2.8, 3.0, 2.4, 1.5].map((y, i) => ({ x: i + 8, y }));

	const data: EnergyCardsData = {
		cards: [
			{
				id: 'sun',
				title: 'Solar',
				icon: SunIcon,
				tone: 'amber',
				meta: 'Today · kW',
				value: '2.1',
				unit: 'kW',
				delta: { value: 2.1, prior: 1.7, change: 'absolute', unit: 'kW' },
				caption: 'Peak 3.0 kW at 13:00',
				chart: {
					label: 'Solar output today, peaking at 3.0 kW, now 2.1 kW',
					x: {
						min: 8,
						max: 15,
						ticks: [
							{ value: 8, label: '08' },
							{ value: 12, label: '12' },
							{ value: 15, label: '15' }
						]
					},
					y: {
						min: 0,
						max: 3.5,
						ticks: [
							{ value: 3, label: '3' },
							{ value: 0, label: '0' }
						]
					},
					series: [{ points, curve: 'smooth', area: true }],
					now: 11,
					marks: [{ x: 11, y: 2.1, kind: 'now' }]
				}
			}
		]
	};
</script>

<EnergyCards {data} class="sm:grid-cols-1 lg:grid-cols-1" />
