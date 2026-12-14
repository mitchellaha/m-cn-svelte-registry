<script lang="ts">
	import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert';
	import { PeriodTrack } from '$lib/registry/ui/period-track/index.js';

	// Day numbers from 1 Jan: three 30-day months, today on day 75.
	const periods = [
		{ label: 'Jan', start: 0, end: 31 },
		{ label: 'Feb', start: 31, end: 59 },
		{ label: 'Mar', start: 59, end: 90 }
	];
</script>

<div class="flex w-full max-w-md flex-col gap-6 p-6">
	<PeriodTrack {periods} segments={[{ start: 50, end: 80 }]} aria-label="Open, due day 80" />
	<PeriodTrack
		{periods}
		segments={[
			{ start: 10, end: 40, tone: 'amber', faded: true },
			{ start: 40, end: 75, tone: 'red' }
		]}
		aria-label="35 days late"
	>
		{#snippet marker()}
			<span
				class="flex size-5 items-center justify-center rounded-full bg-red-600 text-background dark:bg-red-400"
			>
				<TriangleAlertIcon class="size-3" />
			</span>
		{/snippet}
	</PeriodTrack>
	<PeriodTrack
		{periods}
		segments={[{ start: 20, end: 75, tone: 'emerald' }]}
		hideLabels
		aria-label="Running"
	/>
</div>
