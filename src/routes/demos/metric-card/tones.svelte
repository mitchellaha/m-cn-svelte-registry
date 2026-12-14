<script lang="ts">
	import CircleIcon from '@lucide/svelte/icons/circle';
	import * as MetricCard from '$lib/registry/ui/metric-card/index.js';

	const tones: MetricCard.Tone[] = [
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

<div class="@container">
	<div class="grid gap-3 @xl:grid-cols-2">
		{#each tones as tone (tone)}
			<MetricCard.Root {tone}>
				<MetricCard.Header>
					<MetricCard.Title><CircleIcon /> {tone}</MetricCard.Title>
				</MetricCard.Header>
				<MetricCard.Content>
					<MetricCard.Value>42</MetricCard.Value>
				</MetricCard.Content>
			</MetricCard.Root>
		{/each}
	</div>
</div>
