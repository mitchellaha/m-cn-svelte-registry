<script lang="ts">
	import { PeriodTrack } from '$lib/registry/ui/period-track/index.js';

	// Day numbers from 1 Jan, three months of about 30 days.
	const periods = [
		{ label: 'Jan', start: 0, end: 31 },
		{ label: 'Feb', start: 31, end: 59 },
		{ label: 'Mar', start: 59, end: 90 }
	];
</script>

<div class="flex w-full max-w-md flex-col gap-6">
	<PeriodTrack {periods} segments={[{ start: 50, end: 80 }]} aria-label="Open from day 50 to 80" />
	<PeriodTrack
		{periods}
		segments={[
			{ start: 10, end: 40, tone: 'amber', faded: true },
			{ start: 40, end: 75, tone: 'red' }
		]}
		aria-label="Late since day 40"
	/>
</div>
