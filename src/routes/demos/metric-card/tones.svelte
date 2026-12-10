<script lang="ts">
	import CircleIcon from '@lucide/svelte/icons/circle';
	import { MetricCard, type MetricCardTone } from '$lib/registry/ui/metric-card/index.js';

	const tones: MetricCardTone[] = [
		'neutral',
		'pink',
		'orange',
		'amber',
		'lime',
		'emerald',
		'sky',
		'violet'
	];
</script>

<div class="grid gap-3 sm:grid-cols-2">
	{#each tones as tone (tone)}
		<MetricCard {tone} icon={CircleIcon} title={tone} value="42" />
	{/each}
</div>
