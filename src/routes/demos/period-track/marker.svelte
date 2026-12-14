<script lang="ts">
	import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert';
	import { PeriodTrack } from '$lib/registry/ui/period-track/index.js';

	const periods = [
		{ label: 'Jan', start: 0, end: 31 },
		{ label: 'Feb', start: 31, end: 59 },
		{ label: 'Mar', start: 59, end: 90 }
	];
</script>

<div class="w-full max-w-md">
	<PeriodTrack {periods} segments={[{ start: 20, end: 75, tone: 'red' }]} aria-label="35 days late">
		{#snippet marker()}
			<span
				class="flex size-5 items-center justify-center rounded-full bg-red-600 text-background dark:bg-red-400"
			>
				<TriangleAlertIcon class="size-3" />
			</span>
		{/snippet}
	</PeriodTrack>
</div>
